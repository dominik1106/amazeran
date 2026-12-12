import type { CharacterData } from '../actors/character/character.data';
import type { MeleeWeaponData } from '../items/melee-weapon/melee-weapon.data';
import type { ArmorData } from '../items/armor/armor.data';
import type { RangedWeaponData } from '../items/ranged-weapon/ranged-weapon.data';
import type { MiscItemData } from '../items/misc/misc.data';
import type { SkillData } from '../items/skill/skill.data';
import type { TalentData } from '../items/talent/talent.data';

declare module 'fvtt-types/configuration' {
  // Everything that rolls or renders runs after `ready`, so treat game globals as initialized.
  interface AssumeHookRan {
    ready: never;
  }

  interface DataModelConfig {
    Actor: { character: typeof CharacterData };
    Item: {
      misc: typeof MiscItemData;
      skill: typeof SkillData;
      talent: typeof TalentData;
      meleeWeapon: typeof MeleeWeaponData;
      rangedWeapon: typeof RangedWeaponData;
      armor: typeof ArmorData;
    };
  }
}
