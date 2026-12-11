import type { DeepPartial } from 'fvtt-types/utils';
import { CHECK_DICE, CHECK_SCHIPS, CheckConfig } from '../data/check-config';

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Captions for the dice preview, by the rank of the die that counts. */
const COUNTED_CAPTIONS: Record<number, string> = {
  1: 'AMAZERAN.Roll.countsHighest',
  2: 'AMAZERAN.Roll.countsSecondHighest',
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

export type CheckDialogData = {
  /** Shown in the window title, e.g. "Klettern". */
  label: string;
  /** The value the check is made with, e.g. a skill's PW. */
  target: number;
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
    position: { width: 380 },
    actions: {
      selectSegment: CheckDialog.#onSelectSegment,
    },
    form: {
      handler: CheckDialog.#onSubmit,
      closeOnSubmit: true,
    },
  } satisfies foundry.applications.api.ApplicationV2.DefaultOptions;

  // Parts render in this order: the dice preview sits below the roll button.
  static override PARTS = {
    choices: {
      template: 'systems/amazeran/templates/dialogs/check-choices.hbs',
    },
    form: { template: 'systems/amazeran/templates/dialogs/check.hbs' },
    footer: { template: 'templates/generic/form-footer.hbs' },
    preview: {
      template: 'systems/amazeran/templates/dialogs/check-preview.hbs',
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

  override get title() {
    return this.#data?.label ?? super.title;
  }

  protected override async _prepareContext(
    options: foundry.applications.api.ApplicationV2.RenderOptions & {
      isFirstRender: boolean;
    },
  ) {
    const context = await super._prepareContext(options);
    const { config, target } = this.#data;
    return {
      ...context,
      fields: config.schema.fields,
      config,
      target,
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

    // ... and redraw only the dice preview from the updated model.
    this.#data.config.updateSource({ [input.name]: value });
    await this.render({ parts: ['preview'] });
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
