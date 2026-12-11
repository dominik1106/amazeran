import { ATTRIBUTES, type AttributeKey } from '../config/attributes';
import { rollCheck } from '../rolls';
import { makeAttributesField } from './fields/attributes';

const { HTMLField, NumberField, SchemaField, StringField } =
  foundry.data.fields;

type CharacterInitialized =
  foundry.data.fields.SchemaField.InitializedData<CharacterSchema>;

type DerivedTalent = { itemId: string; name: string };
/** A talent whose skill is not on the character; `skill` is what it asks for ('' = none set). */
type OrphanedTalent = DerivedTalent & { skill: string };
type DerivedSkill = {
  itemId: string;
  name: string;
  check: [AttributeKey, AttributeKey, AttributeKey];
  talents: DerivedTalent[];
  base: number;
  fw: number;
  pw: number;
  pwt: number;
};

type CharacterItem = {
  
}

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
  skills: DerivedSkill[];
  orphanedTalents: OrphanedTalent[];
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

    const { skill: skills, talent: talents } = this.parent.itemTypes;
    this.skills = skills.map((skill) => {
      const { first, second, third } = skill.system.check;
      const { fw } = skill.system;

      const base = Math.round(
        (attributes[first] + attributes[second] + attributes[third]) / 3,
      );
      return {
        itemId: skill.id,
        name: skill.name,
        check: [first, second, third],
        talents: talents
          .filter((t) => t.system.skill === skill.name)
          .map((t) => ({ itemId: t.id, name: t.name })),
        base,
        fw,
        pw: base + Math.round(fw / 2),
        pwt: base + fw,
      };
    });

    const skillNames = new Set(skills.map((s) => s.name));
    this.orphanedTalents = talents
      .filter((t) => !skillNames.has(t.system.skill))
      .map((t) => ({ itemId: t.id, name: t.name, skill: t.system.skill }));
  }

  /** Attribute check: the PW is twice the attribute value; no talents. */
  async rollAttribute(key: AttributeKey, { fastForward = false } = {}) {
    return rollCheck(this.parent, {
      label: game.i18n.localize(ATTRIBUTES[key].label),
      pw: this.attributes[key] * 2,
      fastForward,
    });
  }

  async rollSkill(itemId: string, { fastForward = false } = {}) {
    const skill = this.skills.find((s) => s.itemId === itemId);
    if (!skill) return null;
    return rollCheck(this.parent, {
      label: skill.name,
      pw: skill.pw,
      pwt: skill.pwt,
      talents: skill.talents.map((t) => ({ id: t.itemId, label: t.name })),
      fastForward,
    });
  }
}
