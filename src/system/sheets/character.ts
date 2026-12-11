import type { DeepPartial } from 'fvtt-types/utils';
import { prepareAttributes } from './attributes';

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

const TEMPLATES = 'systems/amazeran/templates/actor/character';

export class CharacterSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static override DEFAULT_OPTIONS = {
    classes: ['amazeran', 'sheet', 'actor'],
    position: { width: 950, height: 'auto' as const },
    window: {
      resizable: true,
      icon: 'fa-solid fa-person',
    },
    form: { submitOnChange: true },
    actions: {
      editItem: CharacterSheet.#onEditItem,
      deleteItem: CharacterSheet.#onDeleteItem,
      rollCheck: CharacterSheet.#onRollCheck
    }
  } satisfies foundry.applications.sheets.ActorSheetV2.DefaultOptions;

  static override PARTS = {
    // sidebar: { template: `${TEMPLATES}/sidebar.hbs` }, // disabled for now; portrait lives in the header
    header: { template: `${TEMPLATES}/header.hbs` },
    tabs: { template: 'templates/generic/tab-navigation.hbs' },

    // tabs
    attributes: { template: `${TEMPLATES}/tabs/attributes.hbs` },
    skills: { template: `${TEMPLATES}/tabs/skills.hbs` },
    supernatural: { template: `${TEMPLATES}/tabs/supernatural.hbs` },
    combat: { template: `${TEMPLATES}/tabs/combat.hbs` },
    inventory: { template: `${TEMPLATES}/tabs/inventory.hbs` },
    notes: { template: `${TEMPLATES}/tabs/notes.hbs` },
  };

  static override TABS = {
    primary: {
      tabs: [
        { id: 'attributes' },
        { id: 'skills' },
        { id: 'supernatural' },
        { id: 'combat' },
        { id: 'inventory' },
        { id: 'notes' },
      ],
      initial: 'attributes',
      labelPrefix: 'AMAZERAN.Character.Sheet.Tabs',
    },
  };

  protected override async _prepareContext(
    options: foundry.applications.api.ApplicationV2.RenderOptions & {
      isFirstRender: boolean;
    },
  ) {
    const context = await super._prepareContext(options);
    return {
      ...context,
      tabs: this._prepareTabs('primary'),
      system: this.actor.system,
      systemFields: this.actor.system.schema.fields,
      attributes: prepareAttributes(
        this.actor.system.schema.fields.attributes.fields,
        this.actor.system.attributes,
      ),
    };
  }

  protected override async _preparePartContext(
    partId: string,
    context: foundry.applications.api.ApplicationV2.RenderContextOf<this>,
    options: DeepPartial<foundry.applications.api.HandlebarsApplicationMixin.RenderOptions>,
  ) {
    const partContext = await super._preparePartContext(
      partId,
      context,
      options,
    );
    // Each tab part gets its own tab descriptor as `tab`, for `{{tab.cssClass}}` in the template.
    const tab = context.tabs?.[partId];
    return tab ? { ...partContext, tab } : partContext;
  }

  #itemFromTarget(target: HTMLElement) {
    const id = target.closest<HTMLElement>('[data-item-id]')?.dataset.itemId;
    return id ? this.actor.items.get(id) : undefined;
  }

  static async #onEditItem(this: CharacterSheet, _event: PointerEvent, target: HTMLElement) {
    await this.#itemFromTarget(target)?.sheet?.render(true);
  }

  static async #onDeleteItem(this: CharacterSheet, _event: PointerEvent, target: HTMLElement) {
    await this.#itemFromTarget(target)?.deleteDialog();
  }

  static async #onRollCheck(this: CharacterSheet, event: PointerEvent, target: HTMLElement) {
    const { rollType, key } = target.dataset;
    const itemId = target.closest<HTMLElement>('[data-item-id]')?.dataset.itemId;
    const system = this.actor.system;
    // Shift-click rolls straight away with the defaults.
    const fastForward = event.shiftKey;
    switch (rollType) {
      case 'skill':
        if (itemId) await system.rollSkill(itemId, { fastForward });
        return;
    }
  }
}
