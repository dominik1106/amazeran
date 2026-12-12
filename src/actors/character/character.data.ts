import { ATTRIBUTES, type AttributeKey } from '../../config/attributes.config';
import { rollCheck } from '../../rolls/rolls';
import { makeAttributesField } from '../../fields/attributes.fields';
import { isWeapon, type WeaponItem } from '../../items/weapon/weapon.data';
import { HIT_ZONES, WOUND_PAIN_CHECK, type HitZoneKey } from '../../config/hit-zones.config';

const { HTMLField, NumberField, SchemaField, StringField, DocumentIdField } =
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
  /** Where the weapon is equipped; 'both' = a two-handed weapon in use. */
  hand: HandSlot | 'both' | null;
};

export type DerivedMeleeWeapon = DerivedWeaponBase & { defense: number };
export type DerivedRangedWeapon = DerivedWeaponBase & { drawTime: number };

export type HandSlot = 'main' | 'off';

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

type ZoneWoundThreshold = { ws: number; rs: number; total: number };

type CharacterDerivedData = {
  derived: {
    woundThreshold: number;
    magicResistance: number;
    speed: number;
    initiative: number;
    damageBonus: number;
    endurance: number;
    /** BE: the sum over all worn armor. */
    encumbrance: number;
  };
  hp: CharacterInitialized['hp'] & {
    bloodied: boolean;
  };
  skills: DerivedSkill[];
  orphanedTalents: OrphanedTalent[];
  /** WS* per hit zone: the wound threshold plus the armor (RS) on that zone; `general` = without zones. */
  woundThresholds: Record<HitZoneKey, ZoneWoundThreshold>;
  meleeWeapons: DerivedMeleeWeapon[];
  rangedWeapons: DerivedRangedWeapon[];
};

/** "Konstitution × 2": where an attribute check's PW comes from, for the check dialog. */
const attributePwLabel = (key: AttributeKey) =>
  `${game.i18n.localize(ATTRIBUTES[key].label)} × 2`;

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
  equipment: new SchemaField({
    main: new DocumentIdField({ readonly: false, initial: null }),
    off: new DocumentIdField({ readonly: false, initial: null }),
  }),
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

    const wornArmor = this.parent.itemTypes.armor.filter((armor) => armor.system.worn);

    this.derived = {
      woundThreshold: 4 + Math.floor(attributes.KO / 4),
      magicResistance: 4 + Math.floor(attributes.MU / 4),
      speed: 4 + Math.floor(attributes.GE / 4),
      initiative: attributes.IN,
      damageBonus: Math.floor(attributes.KK / 4),
      endurance: attributes.KO,
      encumbrance: wornArmor.reduce((sum, armor) => sum + armor.system.encumbrance, 0),
    };

    this.hp.bloodied = this.hp.value <= Math.floor(this.hp.max / 2);

    // RS per zone: the sum over all worn armor.
    const ws = this.derived.woundThreshold;
    this.woundThresholds = Object.fromEntries(
      (Object.keys(HIT_ZONES) as HitZoneKey[]).map((zone) => {
        const rs = wornArmor.reduce((sum, armor) => sum + armor.system.protection[zone], 0);
        return [zone, { ws, rs, total: ws + rs }];
      }),
    ) as Record<HitZoneKey, ZoneWoundThreshold>;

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

    // Equipped weapons: a two-handed main weapon blocks the off hand, whatever is stored there.
    const main = this.#weapon(this.equipment.main);
    const twoHanded = main?.system.hands === 2;
    const off = twoHanded ? null : this.#weapon(this.equipment.off);
    const handOf = (id: string): DerivedWeaponBase['hand'] =>
      id === main?.id ? (twoHanded ? 'both' : 'main') : id === off?.id ? 'off' : null;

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
        hand: handOf(weapon.id),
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

  /** The weapon with this id on the character, or null (none set, deleted, or not a weapon). */
  #weapon(id: string | null) {
    const item = id ? this.parent.items.get(id) : undefined;
    return item && isWeapon(item) ? item : null;
  }

  /** Equip a weapon in a hand; a two-handed weapon always takes both. */
  async equip(itemId: string, slot: HandSlot) {
    const weapon = this.#weapon(itemId);
    if (!weapon) return;
    let { main, off } = this.equipment;

    if (weapon.system.hands === 2) {
      [main, off] = [itemId, null];
    } else if (slot === 'main') {
      if (off === itemId) off = null; // moved from the off hand
      main = itemId;
    } else {
      // Moved from the main hand, or the off hand is needed while a two-handed weapon holds both.
      if (main === itemId || this.#weapon(main)?.system.hands === 2) main = null;
      off = itemId;
    }
    return this.parent.update({ system: { equipment: { main, off } } });
  }

  /** Take a weapon out of whichever hand(s) hold it. */
  async unequip(itemId: string) {
    const { main, off } = this.equipment;
    return this.parent.update({
      system: {
        equipment: {
          main: main === itemId ? null : main,
          off: off === itemId ? null : off,
        },
      },
    });
  }

  /** Attribute check: the PW is twice the attribute value; no talents. */
  async rollAttribute(key: AttributeKey, { fastForward = false } = {}) {
    return rollCheck(this.parent, {
      label: game.i18n.localize(ATTRIBUTES[key].label),
      pw: this.attributes[key] * 2,
      pwLabel: attributePwLabel(key),
      fastForward,
    });
  }

  /** Wundschmerz: a check with the zone's attribute (PW = 2 × attribute) against 20. */
  async rollWoundPain(
    zone: HitZoneKey,
    { fastForward = false, details = [] as string[] } = {},
  ) {
    const { attribute, label } = HIT_ZONES[zone];
    return rollCheck(this.parent, {
      label: game.i18n.format('AMAZERAN.HitZone.check', {
        zone: game.i18n.localize(label),
      }),
      pw: this.attributes[attribute] * 2,
      pwLabel: attributePwLabel(attribute),
      defaults: { ...WOUND_PAIN_CHECK },
      fastForward,
      details,
    });
  }

  /**
   * Roll the hit zone with 1W6, then the Wundschmerz check for that zone. The W6 is not posted
   * on its own: it shows in the dialog title (the zone) and in the check's chat message.
   */
  async rollRandomWoundPain({ fastForward = false } = {}) {
    const roll = await new Roll('1d6').evaluate();
    const entry = Object.entries(HIT_ZONES).find(([, z]) => z.roll === roll.total);
    if (!entry) return null;
    const zone = entry[0] as HitZoneKey;
    return this.rollWoundPain(zone, {
      fastForward,
      details: [game.i18n.format('AMAZERAN.HitZone.rolled', { result: roll.total })],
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
