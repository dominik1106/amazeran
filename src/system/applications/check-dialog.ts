import type { DeepPartial } from 'fvtt-types/utils';
import { CHECK_DICE, CHECK_SCHIPS, CheckConfig } from '../data/check-config';
import type { CheckOptions } from '../rolls';

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Captions for the dice preview, by the rank of the die that counts. */
const COUNTED_CAPTIONS: Record<number, string> = {
  1: 'AMAZERAN.Roll.countsHighest',
  2: 'AMAZERAN.Roll.countsSecondHighest',
};

/** A signed number with a real minus sign: +6, −2, ±0. */
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0');

/**
 * Chance that the counted die shows at least `needed`: with `count` dice and the
 * `rank`-th highest counting, at least `rank` dice must reach it (binomial sum).
 */
const successChance = (needed: number, count: number, rank: number) => {
  const p = Math.min(1, Math.max(0, (21 - needed) / 20));
  let chance = 0;
  for (let k = rank; k <= count; k++) {
    let ways = 1; // C(count, k)
    for (let i = 0; i < k; i++) ways = (ways * (count - i)) / (i + 1);
    chance += ways * p ** k * (1 - p) ** (count - k);
  }
  return chance;
};

/** Options for a row of joined toggle buttons (see the `segmented` partial in check-choices.hbs). */
const segmentOptions = (
  choices: Record<string, { label: string }>,
  current: string | number,
) =>
  Object.entries(choices).map(([value, { label }]) => ({
    value,
    label,
    pressed: value === String(current),
  }));

export type CheckDialogData = Pick<
  CheckOptions,
  'label' | 'pw' | 'pwLabel' | 'pwt' | 'talents'
> & {
  /** Pre-filled options; the dialog edits this model and resolves with it. */
  config: CheckConfig;
};

/**
 * The options dialog shown before a check.
 * Use {@link CheckDialog.prompt}: it resolves with the chosen options, or null when closed.
 */
export class CheckDialog extends HandlebarsApplicationMixin(ApplicationV2) {
  static override DEFAULT_OPTIONS = {
    tag: 'form',
    classes: ['amazeran', 'check-dialog'],
    window: {
      icon: 'fa-solid fa-dice-d20',
      contentClasses: ['standard-form'],
    },
    position: { width: 780 },
    actions: {
      selectSegment: CheckDialog.#onSelectSegment,
    },
    form: {
      handler: CheckDialog.#onSubmit,
      closeOnSubmit: true,
    },
  } satisfies foundry.applications.api.ApplicationV2.DefaultOptions;

  // Laid out as a grid in CSS: options on the left, the summary card on the right.
  static override PARTS = {
    choices: {
      template: 'systems/amazeran/templates/dialogs/check-choices.hbs',
    },
    form: { template: 'systems/amazeran/templates/dialogs/check.hbs' },
    footer: { template: 'templates/generic/form-footer.hbs' },
    summary: {
      template: 'systems/amazeran/templates/dialogs/check-summary.hbs',
    },
  };

  /** Open the dialog and wait for the user's choice. */
  static prompt(data: CheckDialogData): Promise<CheckConfig | null> {
    return new Promise((resolve) => {
      const dialog = new CheckDialog();
      dialog.#data = data;
      dialog.#resolve = resolve;
      void dialog.render({ force: true });
    });
  }

  #data!: CheckDialogData;
  #resolve?: (config: CheckConfig | null) => void;

  /** Talents are only offered when there is a PW(T) to switch to. */
  get #talents() {
    return this.#data.pwt === undefined ? [] : (this.#data.talents ?? []);
  }

  /** The check value for the current choice: PW(T) with a talent, PW otherwise. */
  get #checkValue() {
    const { pw, pwt, config } = this.#data;
    const withTalent = this.#talents.some((t) => t.id === config.talent);
    return withTalent && pwt !== undefined ? pwt : pw;
  }

  override get title() {
    return this.#data?.label ?? super.title;
  }

  protected override async _prepareContext(
    options: foundry.applications.api.ApplicationV2.RenderOptions & {
      isFirstRender: boolean;
    },
  ) {
    const context = await super._prepareContext(options);
    const { config, label, pwLabel } = this.#data;
    const talents = this.#talents;
    const talent = talents.find((t) => t.id === config.talent);
    const checkValue = this.#checkValue;
    const total = checkValue + config.modifier - config.qualityPenalty;
    const { difficulty } = config;
    const needed = difficulty === null ? null : difficulty - total;
    return {
      ...context,
      fields: config.schema.fields,
      config,
      label,
      summary: {
        talent: talent?.label,
        dice: `${config.diceCount}W20`,
        valueLabel: talent
          ? _loc('AMAZERAN.Roll.pwt')
          : (pwLabel ?? _loc('AMAZERAN.Roll.pw')),
        checkValue,
        // Only the modifiers that are set; negative ones are highlighted.
        modifiers: [
          config.modifier && {
            label: _loc('AMAZERAN.Roll.modifier'),
            value: signed(config.modifier),
            css: config.modifier < 0 ? 'negative' : 'positive',
          },
          config.qualityPenalty && {
            label: `${_loc('AMAZERAN.Roll.highQuality')} (${config.highQuality})`,
            value: signed(-config.qualityPenalty),
            css: 'negative',
          },
        ].filter(Boolean),
        total: signed(total),
        difficulty,
        needed,
        chance:
          needed === null
            ? null
            : `${Math.round(successChance(needed, config.diceCount, config.countedRank) * 100)} %`,
      },
      // "No talent" first; talent names are plain text (localize leaves them as they are).
      talentOptions: talents.length
        ? segmentOptions(
            {
              '': { label: 'AMAZERAN.Roll.noTalent' },
              ...Object.fromEntries(
                talents.map((t) => [t.id, { label: t.label }]),
              ),
            },
            config.talent,
          )
        : null,
      diceOptions: segmentOptions(CHECK_DICE, config.dice),
      schipsOptions: segmentOptions(CHECK_SCHIPS, config.schips),
      // Dice sorted from lowest (left) to highest (right); the counted one is highlighted.
      dicePreview: Array.from({ length: config.diceCount }, (_, i) => ({
        counted: config.diceCount - i === config.countedRank,
      })),
      countedCaption: COUNTED_CAPTIONS[config.countedRank],
      buttons: [
        {
          type: 'submit',
          icon: 'fa-solid fa-dice-d20',
          label: 'AMAZERAN.Roll.roll',
        },
      ],
    };
  }

  /** Mark the clicked segment as pressed and store its value in the group's hidden input. */
  static async #onSelectSegment(
    this: CheckDialog,
    _event: PointerEvent,
    target: HTMLElement,
  ) {
    const group = target.closest('.segmented');
    const input = group?.querySelector<HTMLInputElement>(
      'input[type="hidden"]',
    );
    const value = target.dataset.value;
    if (!group || !input || value === undefined) return;

    // Update the buttons in place (a re-render would lose keyboard focus) ...
    input.value = value;
    for (const button of group.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === target));
    }

    // ... and redraw only the summary from the updated model.
    this.#data.config.updateSource({ [input.name]: value });
    await this.render({ parts: ['summary'] });
  }

  /** Keep the summary in step with the number fields and the visibility select. */
  protected override _onChangeForm(
    formConfig: foundry.applications.api.ApplicationV2.FormConfiguration,
    event: Event,
  ) {
    super._onChangeForm(formConfig, event);
    const form = this.element as HTMLFormElement;
    try {
      this.#data.config.updateSource(
        new foundry.applications.ux.FormDataExtended(form).object,
      );
    } catch {
      return; // e.g. a field cleared halfway through typing; submitting reports it
    }
    void this.render({ parts: ['summary'] });
  }

  static async #onSubmit(
    this: CheckDialog,
    _event: SubmitEvent | Event,
    _form: HTMLFormElement,
    formData: foundry.applications.ux.FormDataExtended,
  ) {
    // The model converts, cleans and validates the form values (throws if invalid).
    const { config } = this.#data;
    config.updateSource(formData.object);
    this.#resolve?.(config);
    this.#resolve = undefined;
  }

  protected override _onClose(
    options: DeepPartial<foundry.applications.api.HandlebarsApplicationMixin.RenderOptions>,
  ) {
    super._onClose(options);
    // Closed without rolling (the submit handler already resolved otherwise).
    this.#resolve?.(null);
    this.#resolve = undefined;
  }
}
