import type { DeepPartial } from 'fvtt-types/utils';
import { prepareAttributes } from './attributes';

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

const TEMPLATES = 'systems/amazeran/templates/actor/character';

export class CharacterSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  static override DEFAULT_OPTIONS = {
    classes: ['amazeran', 'sheet', 'actor'],
    position: { width: 580, height: 450 },
    window: {
      resizable: true,
      icon: 'fa-solid fa-person',
    },
    form: { submitOnChange: true },
  } satisfies foundry.applications.sheets.ActorSheetV2.DefaultOptions;

  static override PARTS = {
    sidebar: { template: `${TEMPLATES}/sidebar.hbs` },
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
}
