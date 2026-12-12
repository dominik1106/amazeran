import { CharacterDataModel } from './actors/character/character.data';
import { CharacterSheet } from './actors/character/character.sheet';
import { SkillDataModel } from './items/skill/skill.data';
import { SkillSheet } from './items/skill/skill.sheet';
import { TalentDataModel } from './items/talent/talent.data';
import { TalentSheet } from './items/talent/talent.sheet';
import { MiscItemModel } from './items/misc/misc.data';
import { MiscItemSheet } from './items/misc/misc.sheet';
import { MeleeWeaponDataModel } from './items/melee-weapon/melee-weapon.data';
import { MeleeWeaponSheet } from './items/melee-weapon/melee-weapon.sheet';
import { RangedWeaponDataModel } from './items/ranged-weapon/ranged-weapon.data';
import { RangedWeaponSheet } from './items/ranged-weapon/ranged-weapon.sheet';
import { ArmorDataModel } from './items/armor/armor.data';
import { ArmorSheet } from './items/armor/armor.sheet';
import { ITEM_ICONS } from './config/item-types.config';

Hooks.once('init', () => {
  console.log('Amazeran | Hello, world!');

  Object.assign(CONFIG.Item.typeIcons, ITEM_ICONS);

  CONFIG.Actor.dataModels.character = CharacterDataModel;

  foundry.documents.collections.Actors.registerSheet(
    'amazeran',
    CharacterSheet,
    {
      types: ['character'],
      makeDefault: true,
      label: 'Amazeran Character Sheet',
    },
  );

  CONFIG.Item.dataModels.skill = SkillDataModel;

  foundry.documents.collections.Items.registerSheet('amazeran', SkillSheet, {
    types: ['skill'],
    makeDefault: true,
    label: 'Amazeran Skill Sheet',
  });

  CONFIG.Item.dataModels.talent = TalentDataModel;

  foundry.documents.collections.Items.registerSheet('amazeran', TalentSheet, {
    types: ['talent'],
    makeDefault: true,
    label: 'Amazeran Talent Sheet',
  });

  CONFIG.Item.dataModels.misc = MiscItemModel;

  foundry.documents.collections.Items.registerSheet('amazeran', MiscItemSheet, {
    types: ['misc'],
    makeDefault: true,
    label: 'Amazeran Misc Item Sheet',
  });

  CONFIG.Item.dataModels.meleeWeapon = MeleeWeaponDataModel;

  foundry.documents.collections.Items.registerSheet('amazeran', MeleeWeaponSheet, {
    types: ['meleeWeapon'],
    makeDefault: true,
    label: 'Amazeran Melee Weapon Sheet',
  });

  CONFIG.Item.dataModels.rangedWeapon = RangedWeaponDataModel;

  foundry.documents.collections.Items.registerSheet('amazeran', RangedWeaponSheet, {
    types: ['rangedWeapon'],
    makeDefault: true,
    label: 'Amazeran Ranged Weapon Sheet',
  });

  CONFIG.Item.dataModels.armor = ArmorDataModel;

  foundry.documents.collections.Items.registerSheet('amazeran', ArmorSheet, {
    types: ['armor'],
    makeDefault: true,
    label: 'Amazeran Armor Sheet',
  });
});
