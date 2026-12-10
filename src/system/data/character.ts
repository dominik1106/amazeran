import { makeAttributesField } from './fields/attributes';

const { HTMLField, NumberField, SchemaField, StringField } =
  foundry.data.fields;

type CharacterInitialized =
  foundry.data.fields.SchemaField.InitializedData<CharacterSchema>;

type CharacterDerivedData = {
  derived: {
    woundThreshold: number;
    magicResistance: number;
    speed: number;
    initiative: number;
    damageBonus: number;
    endurance: number;
  };
  hp: CharacterInitialized['hp'] & {
    bloodied: boolean;
  };
};

const defineSchema = () => ({
  attributes: makeAttributesField(),
  hp: new SchemaField({
    value: new NumberField({
      required: true,
      nullable: false,
      integer: true,
      initial: 10,
      min: 0,
    }),
    max: new NumberField({
      required: true,
      nullable: false,
      integer: true,
      initial: 10,
      min: 0,
    }),
  }),
  notes: new HTMLField({ required: true, initial: '' }),
});

export type CharacterSchema = ReturnType<typeof defineSchema>;

export class CharacterDataModel extends foundry.abstract.TypeDataModel<
  CharacterSchema,
  Actor.Implementation,
  {},
  CharacterDerivedData
> {
  static override LOCALIZATION_PREFIXES = ['AMAZERAN.Character'];

  static override defineSchema() {
    return defineSchema();
  }

  override prepareDerivedData() {
    super.prepareDerivedData();

    const { attributes } = this;

    this.derived = {
      woundThreshold: 4 + Math.floor(attributes.KO / 4),
      magicResistance: 4 + Math.floor(attributes.MU / 4),
      speed: 4 + Math.floor(attributes.GE / 4),
      initiative: attributes.IN,
      damageBonus: Math.floor(attributes.KK / 4),
      endurance: attributes.KO,
    };

    this.hp.bloodied = this.hp.value <= Math.floor(this.hp.max / 2);
  }
}
