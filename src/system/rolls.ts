import { CheckDialog } from './applications/check-dialog';
import {
  CHECK_SCHIPS,
  CheckConfig,
  type CheckConfigData,
  type RollMessageMode,
} from './data/check-config';

/** A talent the check can be made with, offered in the dialog. */
export type CheckTalent = { id: string; label: string };

export type CheckOptions = {
  /** Shown in the dialog title and chat flavor, e.g. "Klettern". */
  label: string;
  /** The check value without a talent, e.g. a skill's PW or 2 × an attribute. */
  pw: number;
  /** Where the PW comes from, shown in the dialog instead of "Probenwert (PW)", e.g. "Konstitution × 2". */
  pwLabel?: string;
  /** The check value with any of the `talents`; without it no talent is offered. */
  pwt?: number;
  /** Talents the player can choose from (all give `pwt`). */
  talents?: CheckTalent[];
  /** Pre-filled dialog values; anything left out uses the schema's initial value. */
  defaults?: CheckConfigData;
  /** Skip the dialog (e.g. shift-click) and roll with the defaults. */
  fastForward?: boolean;
  /** Extra notes for the chat flavor, shown first, e.g. how a random hit zone was rolled. */
  details?: string[];
};

/** The user's current chat mode, if it is one that suits a roll. */
const defaultMessageMode = (): RollMessageMode => {
  const mode = game.settings.get('core', 'messageMode');
  return mode === 'gm' || mode === 'blind' || mode === 'self' ? mode : 'public';
};

export async function rollCheck(
  actor: Actor.Implementation,
  {
    label,
    pw,
    pwLabel,
    pwt,
    talents = [],
    defaults = {},
    fastForward = false,
    details: extraDetails = [],
  }: CheckOptions,
) {
  const initial = new CheckConfig({
    messageMode: defaultMessageMode(),
    ...defaults,
  });

  const config = fastForward
    ? initial
    : await CheckDialog.prompt({ label, pw, pwLabel, pwt, talents, config: initial });
  if (!config) return null; // dialog closed

  // Only a talent from the offered list counts; then the check uses the PW(T).
  const talent =
    pwt === undefined ? undefined : talents.find((t) => t.id === config.talent);
  const checkValue = talent && pwt !== undefined ? pwt : pw;

  const { difficulty } = config;
  // High quality lowers the result; only add terms that are set, so the chat formula stays short.
  const formula = [
    config.diceFormula,
    '@checkValue',
    config.modifier ? '@modifier' : '',
    config.qualityPenalty ? '- @quality' : '',
  ]
    .filter(Boolean)
    .join(' + ')
    .replace('+ -', '-');
  const roll = await new Roll(formula, {
    checkValue,
    modifier: config.modifier,
    quality: config.qualityPenalty,
  }).evaluate();
  // Without a difficulty there is nothing to compare against.
  const success = difficulty === null ? null : roll.total >= difficulty;

  const details: string[] = [...extraDetails];
  if (talent) details.push(talent.label);
  if (difficulty !== null) {
    details.push(`${_loc('AMAZERAN.Roll.difficulty')} ${difficulty}`);
  }
  if (config.highQuality) {
    details.push(`${_loc('AMAZERAN.Roll.highQuality')} ${config.highQuality}`);
  }
  if (config.schipsMode !== 'none') {
    details.push(_loc(CHECK_SCHIPS[config.schipsMode].label));
  }

  let flavor = details.length ? `${label} (${details.join(', ')})` : label;
  if (success !== null) {
    const outcome = _loc(
      success ? 'AMAZERAN.Roll.success' : 'AMAZERAN.Roll.failure',
    );
    flavor += `: <strong>${outcome}</strong>`;
  }

  await roll.toMessage(
    {
      // Only saved actors can roll (sheets, game.actors), so this is safe.
      speaker: ChatMessage.getSpeaker({ actor: actor as Actor.Stored }),
      flavor,
    },
    { messageMode: config.rollMessageMode },
  );

  return { roll, success, difficulty, talent, config };
}
