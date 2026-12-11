import { CharacterDataModel } from './system/data/character';
import { CharacterSheet } from './system/sheets/character';
import { SkillDataModel } from './system/data/skill';
import { SkillSheet } from './system/sheets/skill';
import { TalentDataModel } from './system/data/talent';
import { TalentSheet } from './system/sheets/talent';
import { MiscItemModel } from './system/data/misc-item';
import { MiscItemSheet } from './system/sheets/misc-item';
import { MeleeWeaponDataModel } from './system/data/melee-weapon';
import { MeleeWeaponSheet } from './system/sheets/melee-weapon';
import { ITEM_ICONS } from './system/config/item-types';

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
});
