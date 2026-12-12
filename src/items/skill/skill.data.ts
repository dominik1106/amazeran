import { SKILL_CATEGORY_CHOICES } from '../../config/skill-categories.config';
import { makeAttributeChoiceField } from '../../fields/attributes.fields';

const { NumberField, SchemaField, StringField } = foundry.data.fields;

const defineSchema = () => ({
  // Optional: '' = not categorised yet, so new skills don't silently get a wrong category.
  category: new StringField({
    required: true,
    nullable: false,
    blank: true,
    initial: '',
    choices: SKILL_CATEGORY_CHOICES,
  }),
  check: new SchemaField({
    first: makeAttributeChoiceField('CH'),
    second: makeAttributeChoiceField('CH'),
    third: makeAttributeChoiceField('CH'),
  }),
  // only displayed on actor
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
