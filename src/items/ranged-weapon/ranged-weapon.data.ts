import { WeaponData, intField, weaponFields } from '../weapon/weapon.data';

const defineSchema = () => ({
  ...weaponFields(),
  drawTime: intField(0, { min: 0 }),
});

export type RangedWeaponSchema = ReturnType<typeof defineSchema>;

export class RangedWeaponData extends WeaponData<RangedWeaponSchema> {
  static override LOCALIZATION_PREFIXES = [
    ...WeaponData.LOCALIZATION_PREFIXES,
    'AMAZERAN.RangedWeapon',
  ];

  static override defineSchema() {
    return defineSchema();
  }
}
