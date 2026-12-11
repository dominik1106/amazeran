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

type DerivedDamage = {
  dice: number;
  faces: number;
  /** Weapon modifier, plus the damage bonus for melee weapons. */
  modifier: number;
  /** Foundry roll formula, e.g. "2d6+3". */
  formula: string;
  /** Display form, e.g. "2W6+3". */
  label: string;
};

type DerivedWeaponBase = {
  itemId: string;
  name: string;
  /** The skill the weapon asks for ('' = none set). */
  skill: string;
  skillFound: boolean;
  /** The character has the weapon's talent, so PW(T) is used instead of PW. */
  usesTalent: boolean;
  /** The check value used for the weapon: PW(T) with the talent, PW without, 0 without the skill. */
  pw: number;
  attack: number;
  damage: DerivedDamage;
  reach: number;
};

type DerivedMeleeWeapon = DerivedWeaponBase & { defense: number };
type DerivedRangedWeapon = DerivedWeaponBase & { drawTime: number };

type WeaponItem = Item.Stored<'meleeWeapon' | 'rangedWeapon'>;

const deriveDamage = (
  { dice, faces, modifier }: { dice: number; faces: number; modifier: number },
  bonus: number,
): DerivedDamage => {
  const total = modifier + bonus;
  const mod = total > 0 ? `+${total}` : total < 0 ? `${total}` : '';
  return {
    dice,
    faces,
    modifier: total,
    formula: dice > 0 ? `${dice}d${faces}${mod}` : `${total}`,
    label: dice > 0 ? `${dice}W${faces}${mod}` : `${total}`,
  };
};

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
  meleeWeapons: DerivedMeleeWeapon[];
  rangedWeapons: DerivedRangedWeapon[];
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

    // Weapons: the skill and talent are matched by name, like talents to skills.
    const deriveWeapon = (weapon: WeaponItem, damageBonus: number): DerivedWeaponBase => {
      const { system } = weapon;
      const skill = this.skills.find((s) => s.name === system.skill);
      const usesTalent =
        !!skill && !!system.talent && skill.talents.some((t) => t.name === system.talent);
      const pw = !skill ? 0 : usesTalent ? skill.pwt : skill.pw;
      return {
        itemId: weapon.id,
        name: weapon.name,
        skill: system.skill,
        skillFound: !!skill,
        usesTalent,
        pw,
        attack: pw + system.weaponModifiers.attack,
        damage: deriveDamage(system.damage, damageBonus),
        reach: system.reach,
      };
    };

    const { meleeWeapon: meleeWeapons, rangedWeapon: rangedWeapons } =
      this.parent.itemTypes;
    this.meleeWeapons = meleeWeapons.map((weapon) => {
      const base = deriveWeapon(weapon, this.derived.damageBonus);
      return { ...base, defense: base.pw + weapon.system.weaponModifiers.defense };
    });
    // Ranged weapons do not get the damage bonus from KK.
    this.rangedWeapons = rangedWeapons.map((weapon) => ({
      ...deriveWeapon(weapon, 0),
      drawTime: weapon.system.drawTime,
    }));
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
