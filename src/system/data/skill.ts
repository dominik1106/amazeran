import { makeAttributeChoiceField } from './fields/attributes';

const { HTMLField, NumberField, SchemaField, StringField } =
  foundry.data.fields;

const defineSchema = () => ({
  check: new SchemaField({
    first: makeAttributeChoiceField('CH'),
    second: makeAttributeChoiceField('CH'),
    third: makeAttributeChoiceField('CH'),
  }),
});

export type SkillSchema = ReturnType<typeof defineSchema>;

export class SkillDataModel extends foundry.abstract.TypeDataModel<
  SkillSchema,
  Item.Implementation
> {
  static override LOCALIZATION_PREFIXES = ['AMAZERAN.Skill'];

  static override defineSchema() {
    return defineSchema();
  }

  override prepareDerivedData() {
    super.prepareDerivedData();
  }
}
