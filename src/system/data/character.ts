const { fields } = foundry.data;

const defineSchema = () => ({
  greeting: new fields.StringField({ required: true, initial: 'Hallo Welt!' }),
  hp: new fields.SchemaField({
    value: new fields.NumberField({
      required: true,
      integer: true,
      initial: 10,
      min: 0,
    }),
    max: new fields.NumberField({
      required: true,
      integer: true,
      initial: 10,
      min: 0,
    }),
  }),
  notes: new fields.HTMLField({ required: true, initial: '' }),
});

export type CharacterSchema = ReturnType<typeof defineSchema>;

export class CharacterDataModel extends foundry.abstract.TypeDataModel<
  CharacterSchema,
  Actor.Implementation
> {
  static override LOCALIZATION_PREFIXES = ['AMAZERAN.Character'];

  static override defineSchema() {
    return defineSchema();
  }
}
