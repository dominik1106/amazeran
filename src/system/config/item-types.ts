// config/item-types.ts
import type { DataModelConfig } from 'fvtt-types/configuration';

export type ItemType = keyof DataModelConfig['Item'];

export const ITEM_ICONS = {
  misc: 'fa-solid fa-briefcase',
  meleeWeapon: 'fa-solid fa-sword',
  rangedWeapon: 'fa-solid fa-bow-arrow',
  skill: 'fa-solid fa-book',
  talent: 'fa-solid fa-book-bookmark',
} as const satisfies Record<ItemType, string>;