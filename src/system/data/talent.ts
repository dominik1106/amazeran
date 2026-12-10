const { HTMLField, NumberField, SchemaField, StringField } =
  foundry.data.fields;

const defineSchema = () => ({
  skill: new StringField({
    required: true,
    nullable: false,
    blank: true,
    initial: '',
  }),
});

export type TalentSchema = ReturnType<typeof defineSchema>;

export class TalentDataModel extends foundry.abstract.TypeDataModel<
  TalentSchema,
  Item.Implementation
> {
  static override LOCALIZATION_PREFIXES = ['AMAZERAN.Talent'];

  static override defineSchema() {
    return defineSchema();
  }

  override prepareDerivedData() {
    super.prepareDerivedData();
  }
}
