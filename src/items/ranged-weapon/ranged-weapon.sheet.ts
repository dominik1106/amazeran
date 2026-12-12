import { ITEM_ICONS } from '../../config/item-types.config';

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;

export class RangedWeaponSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
    static override DEFAULT_OPTIONS = {
        classes: ['amazeran', 'sheet', 'item', 'rangedweapon'],
        position: { width: 400, height: 'auto' as const },
        window: { resizable: true, icon: ITEM_ICONS.rangedWeapon },
        form: { submitOnChange: true },
    } satisfies foundry.applications.sheets.ItemSheetV2.DefaultOptions;

    static override PARTS = {
        form: {
            template: '/systems/amazeran/templates/item/ranged-weapon.hbs',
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
        };
    }
}