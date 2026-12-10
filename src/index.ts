import { CharacterDataModel } from './system/data/character';
import { CharacterSheet } from './system/sheets/character';

Hooks.once('init', () => {
  console.log('Amazeran | Hello, world!');

  CONFIG.Actor.dataModels.character = CharacterDataModel;

  foundry.documents.collections.Actors.unregisterSheet(
    'core',
    foundry.appv1.sheets.ActorSheet,
  );
  foundry.documents.collections.Actors.registerSheet(
    'amazeran',
    CharacterSheet,
    {
      types: ['character'],
      makeDefault: true,
      label: 'Amazeran Character Sheet',
    },
  );
});
