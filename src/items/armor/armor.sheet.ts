import { HIT_ZONES } from '../../config/hit-zones.config';
import { ITEM_ICONS } from '../../config/item-types.config';

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class ArmorSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
    static override DEFAULT_OPTIONS = {
        classes: ['amazeran', 'sheet', 'item', 'armor'],
        position: { width: 400, height: 'auto' as const },
        window: { resizable: true, icon: ITEM_ICONS.armor },
        form: { submitOnChange: true },
    } satisfies foundry.applications.sheets.ItemSheetV2.DefaultOptions;

    static override PARTS = {
        form: {
            template: '/systems/amazeran/templates/item/armor.hbs',
            templates: ['systems/amazeran/templates/item/parts/physical.hbs'],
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
            system: this.item.system,
            systemFields: this.item.system.schema.fields,
            hitZones: HIT_ZONES,
        };
    }
}