import {
  WeaponModel,
  intField,
  weaponFields,
  weaponModifierFields,
} from '../weapon/weapon.data';

const { SchemaField } = foundry.data.fields;

const defineSchema = () => ({
  ...weaponFields(),
  weaponModifiers: new SchemaField({
    ...weaponModifierFields(),
    defense: intField(),
  }),
});

export type MeleeWeaponSchema = ReturnType<typeof defineSchema>;

export class MeleeWeaponDataModel extends WeaponModel<MeleeWeaponSchema> {
  static override defineSchema() {
    return defineSchema();
  }
}
