import { WeaponModel, intField, weaponFields } from '../weapon/weapon.data';

const defineSchema = () => ({
  ...weaponFields(),
  drawTime: intField(0, { min: 0 }),
});

export type RangedWeaponSchema = ReturnType<typeof defineSchema>;

export class RangedWeaponDataModel extends WeaponModel<RangedWeaponSchema> {
  static override LOCALIZATION_PREFIXES = [
    ...WeaponModel.LOCALIZATION_PREFIXES,
    'AMAZERAN.RangedWeapon',
  ];

  static override defineSchema() {
    return defineSchema();
  }
}
