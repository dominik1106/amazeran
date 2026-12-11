import { PhysicalItemModel, physicalItemFields } from './physical-item';

const { NumberField, SchemaField, StringField } =
    foundry.data.fields;

const defineSchema = () => ({
    ...physicalItemFields(),
    damage: new SchemaField({
        dice: new NumberField({
            required: true,
            nullable: false,
            integer: true,
            initial: 0,
            min: 0,
        }),
        faces: new NumberField({
            required: true,
            nullable: false,
            integer: true,
            initial: 6,
            min: 2
        }),
        modifier: new NumberField({
            required: true,
            nullable: false,
            integer: true,
            initial: 0,
        }),
    }),
    skill: new StringField({ required: true, nullable: false, initial: '' }),
    talent: new StringField({ required: true, nullable: false, initial: '' }),
    weaponModifiers: new SchemaField({
        attack: new NumberField({
            required: true,
            nullable: false,
            integer: true,
            initial: 0,
        }),
        defense: new NumberField({
            required: true,
            nullable: false,
            integer: true,
            initial: 0,
        }),
    }),
    reach: new NumberField({
        required: true,
        nullable: false,
        integer: true,
        initial: 0,
        min: 0
    }),
});

export type MeleeWeaponSchema = ReturnType<typeof defineSchema>;

export class MeleeWeaponDataModel extends PhysicalItemModel<MeleeWeaponSchema> {
    static override LOCALIZATION_PREFIXES = ['AMAZERAN.PhysicalItem', 'AMAZERAN.MeleeWeapon'];

    static override defineSchema() {
        return defineSchema();
    }
}
