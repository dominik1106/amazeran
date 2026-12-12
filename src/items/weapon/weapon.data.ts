import type { DataModelConfig } from 'fvtt-types/configuration';
import { PhysicalItemModel, physicalItemFields } from '../physical/physical.data';

const { NumberField, SchemaField, StringField } = foundry.data.fields;

/** A required, non-null integer field; the shape almost every weapon value has. */
export const intField = (initial = 0, options: { min?: number } = {}) =>
  new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial,
    ...options,
  });

/** Modifiers every weapon has; melee adds `defense` by spreading these into its own field. */
export const weaponModifierFields = () => ({
  attack: intField(),
});

/** Fields every weapon has; spread into each weapon type's schema. */
export const weaponFields = () => ({
  ...physicalItemFields(),
  damage: new SchemaField({
    dice: intField(0, { min: 0 }),
    faces: intField(6, { min: 2 }),
    modifier: intField(),
  }),
  skill: new StringField({ required: true, nullable: false, initial: '' }),
  talent: new StringField({ required: true, nullable: false, initial: '' }),
  weaponModifiers: new SchemaField(weaponModifierFields()),
  reach: intField(0, { min: 0 }),
});

export type WeaponSchema = ReturnType<typeof weaponFields>;

/** Shared logic for weapons. Abstract: never registered as an item type itself. */
export abstract class WeaponModel<
  S extends WeaponSchema = WeaponSchema,
> extends PhysicalItemModel<S> {
  static override LOCALIZATION_PREFIXES = [
    'AMAZERAN.PhysicalItem',
    'AMAZERAN.Weapon',
  ];

  /** Hands needed to wield the weapon; 2 = it takes main and off hand. */
  get hands(): 1 | 2 {
    return 1; // later: this.properties.has('twoHanded') ? 2 : 1
  }
}

type ItemModels = DataModelConfig['Item'];

/** 'meleeWeapon' | 'rangedWeapon' (and every future type built on WeaponModel) */
export type WeaponType = {
  [K in keyof ItemModels]: InstanceType<ItemModels[K]> extends WeaponModel<any> ? K : never;
}[keyof ItemModels];

export type WeaponItem = Item.Stored<WeaponType>;

export function isWeapon(item: Item.Stored): item is WeaponItem {
  return item.system instanceof WeaponModel;
}
