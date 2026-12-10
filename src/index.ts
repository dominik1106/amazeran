import { CharacterDataModel } from './system/data/character';
import { CharacterSheet } from './system/sheets/character';
import { SkillDataModel } from './system/data/skill';
import { SkillSheet } from './system/sheets/skill';
import { TalentDataModel } from './system/data/talent';
import { TalentSheet } from './system/sheets/talent';

Hooks.once('init', () => {
  console.log('Amazeran | Hello, world!');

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
});
