import type { CharacterDataModel } from '../system/data/character';

declare module 'fvtt-types/configuration' {
  interface DataModelConfig {
    Actor: { character: typeof CharacterDataModel };
  }
}
