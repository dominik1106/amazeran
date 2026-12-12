import type { CharacterDataModel } from '../actors/character/character.data';
import type { MeleeWeaponDataModel } from '../items/melee-weapon/melee-weapon.data';
import type { ArmorDataModel } from '../items/armor/armor.data';
import type { RangedWeaponDataModel } from '../items/ranged-weapon/ranged-weapon.data';
import type { MiscItemModel } from '../items/misc/misc.data';
import type { SkillDataModel } from '../items/skill/skill.data';
import type { TalentDataModel } from '../items/talent/talent.data';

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
