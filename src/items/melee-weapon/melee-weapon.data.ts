import {
  WeaponData,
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

export class MeleeWeaponData extends WeaponData<MeleeWeaponSchema> {
  static override defineSchema() {
    return defineSchema();
  }
}
