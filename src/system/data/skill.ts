import { makeAttributeChoiceField } from './fields/attributes';

const { NumberField, SchemaField } = foundry.data.fields;

const defineSchema = () => ({
  check: new SchemaField({
    first: makeAttributeChoiceField('CH'),
    second: makeAttributeChoiceField('CH'),
    third: makeAttributeChoiceField('CH'),
  }),
  fw: new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 0,
    min: 0,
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
