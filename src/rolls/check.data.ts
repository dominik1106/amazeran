const { NumberField, StringField } = foundry.data.fields;

/** Message modes that make sense for a roll (v14 replaced roll modes with these). */
export const ROLL_MESSAGE_MODES = ['public', 'gm', 'blind', 'self'] as const;
export type RollMessageMode = (typeof ROLL_MESSAGE_MODES)[number];

/** Subtracted from the result per level of "high quality". */
export const HIGH_QUALITY_STEP = 4;

/** Dice pools a check can be rolled with. */
/**
 * Dice pools a check can be rolled with. `counts` is which die counts, from the top:
 * 1 → the highest, 2 → the second highest (the middle one of 3W20).
 */
export const CHECK_DICE = {
  1: { counts: 1, label: 'AMAZERAN.Roll.dice1' },
  3: { counts: 2, label: 'AMAZERAN.Roll.dice3' },
} as const;

/** How fate points (Schips) are used on a check. */
/** How fate points (Schips) are used on a check; `extraDice` are added to the pool. */
export const CHECK_SCHIPS = {
  none: { extraDice: 0, label: 'AMAZERAN.Roll.schipsNone' },
  withoutTrait: { extraDice: 1, label: 'AMAZERAN.Roll.schipsWithoutTrait' },
  withTrait: { extraDice: 2, label: 'AMAZERAN.Roll.schipsWithTrait' },
} as const;
export type SchipsMode = keyof typeof CHECK_SCHIPS;

const defineSchema = () => ({
  // The talent used (its item id), '' = none. The dialog offers the skill's talents;
  // rollCheck ignores an id that is not among them.
  talent: new StringField({
    required: true,
    nullable: false,
    blank: true,
    initial: '',
    label: 'AMAZERAN.Roll.talent',
  }),
  // Optional: without a difficulty the roll only reports its total.
  difficulty: new NumberField({
    required: true,
    nullable: true,
    integer: true,
    initial: null,
    label: 'AMAZERAN.Roll.difficulty',
    hint: 'AMAZERAN.Roll.difficultyHint',
  }),
  modifier: new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 0,
    label: 'AMAZERAN.Roll.modifier',
  }),
  highQuality: new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 0,
    min: 0,
    label: 'AMAZERAN.Roll.highQuality',
    hint: 'AMAZERAN.Roll.highQualityHint',
  }),
  dice: new NumberField({
    required: true,
    nullable: false,
    initial: 1,
    choices: () =>
      Object.fromEntries(
        Object.entries(CHECK_DICE).map(([n, { label }]) => [n, label]),
      ),
    label: 'AMAZERAN.Roll.dice',
  }),
  schips: new StringField({
    required: true,
    nullable: false,
    blank: false,
    initial: 'none',
    choices: () =>
      Object.fromEntries(
        Object.entries(CHECK_SCHIPS).map(([key, { label }]) => [key, label]),
      ),
    label: 'AMAZERAN.Roll.schips',
  }),
  messageMode: new StringField({
    required: true,
    nullable: false,
    blank: false,
    initial: 'public',
    choices: () =>
      Object.fromEntries(
        ROLL_MESSAGE_MODES.map((mode) => [
          mode,
          CONFIG.ChatMessage.modes[mode]?.label ?? mode,
        ]),
      ),
    label: 'AMAZERAN.Roll.messageMode',
  }),
});

export type CheckConfigSchema = ReturnType<typeof defineSchema>;

/** The options for one check, as chosen in the check dialog. Never stored. */
export class CheckConfig extends foundry.abstract.DataModel<CheckConfigSchema> {
  static override defineSchema() {
    return defineSchema();
  }

  /** What high quality subtracts from the result: 4 per level. */
  get qualityPenalty() {
    return this.highQuality * HIGH_QUALITY_STEP;
  }

  /** `messageMode` narrowed to the roll modes; the schema's choices already reject others. */
  get rollMessageMode(): RollMessageMode {
    return this.messageMode as RollMessageMode;
  }

  /** `schips` narrowed to its keys; the schema's choices already reject others. */
  get schipsMode(): SchipsMode {
    return this.schips as SchipsMode;
  }

  /** The dice part of the roll formula. */
  /** How many d20 are rolled, including the extra dice from Schips. */
  get diceCount() {
    const base = this.dice === 3 ? 3 : 1;
    return base + CHECK_SCHIPS[this.schipsMode].extraDice;
  }

  /** Which die counts, from the top: 1 = the highest, 2 = the second highest. */
  get countedRank() {
    return this.dice === 3 ? CHECK_DICE[3].counts : CHECK_DICE[1].counts;
  }

  /** The dice part of the roll formula, e.g. 4d20dl2dh1 = the second highest of four. */
  get diceFormula() {
    const dropHighest = this.countedRank - 1;
    const dropLowest = this.diceCount - this.countedRank;
    return [
      `${this.diceCount}d20`,
      dropLowest ? `dl${dropLowest}` : '',
      dropHighest ? `dh${dropHighest}` : '',
    ].join('');
  }
}

export type CheckConfigData =
  foundry.data.fields.SchemaField.CreateData<CheckConfigSchema>;
