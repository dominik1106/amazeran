import type { CharacterDataModel } from '../system/data/character';
import type { MeleeWeaponDataModel } from '../system/data/melee-weapon';
import type { ArmorDataModel } from '../system/data/armor';
import type { RangedWeaponDataModel } from '../system/data/ranged-weapon';
import type { MiscItemModel } from '../system/data/misc-item';
import type { SkillDataModel } from '../system/data/skill';
import type { TalentDataModel } from '../system/data/talent';

declare module 'fvtt-types/configuration' {
  // Everything that rolls or renders runs after `ready`, so treat game globals as initialized.
  interface AssumeHookRan {
    ready: never;
  }

  interface DataModelConfig {
    Actor: { character: typeof CharacterDataModel };
    Item: {
      misc: typeof MiscItemModel;
      skill: typeof SkillDataModel;
      talent: typeof TalentDataModel;
      meleeWeapon: typeof MeleeWeaponDataModel;
      rangedWeapon: typeof RangedWeaponDataModel;
      armor: typeof ArmorDataModel;
    };
  }
}
