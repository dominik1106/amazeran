const { NumberField, StringField } = foundry.data.fields;

import type { DataModelConfig } from 'fvtt-types/configuration';

type ItemModels = DataModelConfig['Item'];

/** 'misc' | 'meleeWeapon' (and every future type built on PhysicalItemModel) */
export type PhysicalItemType = {
  [K in keyof ItemModels]: InstanceType<ItemModels[K]> extends PhysicalItemModel<any> ? K : never;
}[keyof ItemModels];

export type PhysicalItem = Item.Stored<PhysicalItemType>;

export function isPhysicalItem(item: Item.Stored): item is PhysicalItem {
  return item.system instanceof PhysicalItemModel;
}

/** Fields every physical item has; spread into each item type's schema. */
export const physicalItemFields = () => ({
  description: new StringField({ required: true, blank: true, initial: '' }),
  amount: new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 1,
    min: 0,
  }),
  hardness: new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 0,
  }),
  wear: new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 0,
  }),
});

export type PhysicalSchema = ReturnType<typeof physicalItemFields>;

/** Shared logic for physical items. Abstract: never registered as an item type itself. */
export abstract class PhysicalItemModel<
  S extends PhysicalSchema = PhysicalSchema,
> extends foundry.abstract.TypeDataModel<S, Item.Implementation> {
  /** Labels for the shared fields; subclasses can append their own prefix. */
  static override LOCALIZATION_PREFIXES = ['AMAZERAN.PhysicalItem'];

  /** Broken once the wear exceeds the hardness (a new item with 0/0 is intact). */
  get isBroken() {
    return this.wear > this.hardness;
  }
}
