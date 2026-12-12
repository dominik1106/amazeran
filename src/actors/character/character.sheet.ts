import { isAttributeKey } from '../../config/attributes.config';
import type { DeepPartial } from 'fvtt-types/utils';
import { prepareAttributes } from './attributes.context';
import { isPhysicalItem } from '../../items/physical/physical.data';
import { ITEM_ICONS } from '../../config/item-types.config';
import { prepareHitZones } from './hit-zones.context';
import { prepareEquippedWeapons } from './equipped-weapons.context';
import { HIT_ZONES, isHitZoneKey } from '../../config/hit-zones.config';
import { PROTECTION_KEYS } from '../../items/armor/protection.fields';

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;
const { SearchFilter } = foundry.applications.ux;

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
      rollCheck: CharacterSheet.#onRollCheck,
      toggleHand: CharacterSheet.#onToggleHand,
      toggleWorn: CharacterSheet.#onToggleWorn,
    },
  } satisfies foundry.applications.sheets.ActorSheetV2.DefaultOptions;

  static override PARTS = {
    // sidebar: { template: `${TEMPLATES}/sidebar.hbs` }, // disabled for now; portrait lives in the header
    header: { template: `${TEMPLATES}/header.hbs` },
    tabs: { template: 'templates/generic/tab-navigation.hbs' },

    // tabs
    attributes: { template: `${TEMPLATES}/tabs/attributes.hbs`, scrollable: [''] },
    skills: { template: `${TEMPLATES}/tabs/skills.hbs`, scrollable: [''] },
    supernatural: { template: `${TEMPLATES}/tabs/supernatural.hbs`, scrollable: [''] },
    combat: { template: `${TEMPLATES}/tabs/combat.hbs`, scrollable: [''] },
    equipment: { template: `${TEMPLATES}/tabs/equipment.hbs`, scrollable: [''] },
    inventory: { template: `${TEMPLATES}/tabs/inventory.hbs`, scrollable: [''] },
    notes: { template: `${TEMPLATES}/tabs/notes.hbs`, scrollable: [''] },
  };

  static override TABS = {
    primary: {
      tabs: [
        { id: 'attributes' },
        { id: 'skills' },
        { id: 'supernatural' },
        { id: 'combat' },
        { id: 'equipment' },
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
      itemIcons: ITEM_ICONS,
      hitZones: prepareHitZones(this.actor.system.woundThresholds),
      equippedWeapons: prepareEquippedWeapons(this.actor.system),
      attributes: prepareAttributes(
        this.actor.system.schema.fields.attributes.fields,
        this.actor.system.attributes,
      ),
      inventory: this.actor.items.filter(isPhysicalItem),
      armor: this.actor.itemTypes.armor,
      // Columns of the armor table, in the same order as on the armor sheet.
      armorZones: PROTECTION_KEYS.map((key) => ({
        key,
        icon: HIT_ZONES[key].icon,
        label: HIT_ZONES[key].label,
        ...this.actor.system.woundThresholds[key],
      })),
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

  /**
   * Live search in the skills tab. Filters every element with a `data-search` attribute
   * (the skill rows; orphaned talents are always shown);
   * the input has no `name`, so it is never saved to the actor.
   */
  #skillSearch = new SearchFilter({
    inputSelector: 'input.skill-search',
    contentSelector: '[data-tab="skills"]',
    callback: (_event, query, rgx, content) => {
      if (!content) return;
      let matches = 0;
      for (const el of content.querySelectorAll<HTMLElement>('[data-search]')) {
        const match =
          !query || SearchFilter.testQuery(rgx, el.dataset.search ?? '');
        el.hidden = !match;
        if (match) matches++;
      }
      // "Nothing found" only while searching and nothing matched.
      const empty = content.querySelector<HTMLElement>('.search-empty');
      if (empty) empty.hidden = !query || matches > 0;
    },
  });

  protected override _attachPartListeners(
    partId: string,
    htmlElement: HTMLElement,
    options: DeepPartial<foundry.applications.api.HandlebarsApplicationMixin.RenderOptions>,
  ) {
    super._attachPartListeners(partId, htmlElement, options);
    // Re-bound after every render; bind() restores the query and re-applies the filter.
    if (partId === 'skills') this.#skillSearch.bind(htmlElement);
  }

  #itemFromTarget(target: HTMLElement) {
    const id = target.closest<HTMLElement>('[data-item-id]')?.dataset.itemId;
    return id ? this.actor.items.get(id) : undefined;
  }

  static async #onEditItem(
    this: CharacterSheet,
    _event: PointerEvent,
    target: HTMLElement,
  ) {
    await this.#itemFromTarget(target)?.sheet?.render(true);
  }

  static async #onDeleteItem(
    this: CharacterSheet,
    _event: PointerEvent,
    target: HTMLElement,
  ) {
    await this.#itemFromTarget(target)?.deleteDialog();
  }

  /** Hand buttons in the weapon tables: equip in that hand, or unequip if it is already there. */
  static async #onToggleHand(
    this: CharacterSheet,
    _event: PointerEvent,
    target: HTMLElement,
  ) {
    const { slot } = target.dataset;
    const itemId =
      target.closest<HTMLElement>('[data-item-id]')?.dataset.itemId;
    if (!itemId || (slot !== 'main' && slot !== 'off')) return;
    const system = this.actor.system;
    const weapon = [...system.meleeWeapons, ...system.rangedWeapons].find(
      (w) => w.itemId === itemId,
    );
    if (!weapon) return;
    const held = weapon.hand === slot || weapon.hand === 'both';
    await (held ? system.unequip(itemId) : system.equip(itemId, slot));
  }

  /** Shirt button in the armor table: put it on or take it off. */
  static async #onToggleWorn(
    this: CharacterSheet,
    _event: PointerEvent,
    target: HTMLElement,
  ) {
    const item = this.#itemFromTarget(target);
    if (item?.type !== 'armor') return;
    await item.update({ system: { worn: !item.system.worn } });
  }

  static async #onRollCheck(
    this: CharacterSheet,
    event: PointerEvent,
    target: HTMLElement,
  ) {
    const { rollType, key } = target.dataset;
    const itemId =
      target.closest<HTMLElement>('[data-item-id]')?.dataset.itemId;
    const system = this.actor.system;
    // Shift-click rolls straight away with the defaults.
    const fastForward = event.shiftKey;
    switch (rollType) {
      case 'attribute':
        if (isAttributeKey(key))
          await system.rollAttribute(key, { fastForward });
        return;
      case 'skill':
        if (itemId) await system.rollSkill(itemId, { fastForward });
        return;
      case 'woundPain':
        if (isHitZoneKey(key)) await system.rollWoundPain(key, { fastForward });
        return;
      case 'woundPainRandom':
        await system.rollRandomWoundPain({ fastForward });
        return;
    }
  }
}
