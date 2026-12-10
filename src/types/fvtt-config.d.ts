import type { CharacterDataModel } from '../system/data/character';
import type { SkillDataModel } from '../system/data/skill';
import type { TalentDataModel } from '../system/data/talent';

declare module 'fvtt-types/configuration' {
  interface DataModelConfig {
    Actor: { character: typeof CharacterDataModel };
    Item: { skill: typeof SkillDataModel; talent: typeof TalentDataModel };
  }
}
