import type {
  CharacterDataModel,
  DerivedMeleeWeapon,
  DerivedRangedWeapon,
} from '../data/character';

type DerivedWeapon = DerivedMeleeWeapon | DerivedRangedWeapon;
type Stat = { label: string; tooltip: string; value: string | number };

const COMBAT = 'AMAZERAN.Character.Sheet.Combat';
const stat = (key: string, value: string | number): Stat => ({
  label: `${COMBAT}.${key}`,
  tooltip: `${COMBAT}.${key}Long`,
  value,
});

/** The values a card shows: AT/VT for melee, FK/LZ for ranged, then TP and RW. */
const statsOf = (weapon: DerivedWeapon): Stat[] => [
  ...('defense' in weapon
    ? [stat('attack', weapon.attack), stat('defense', weapon.defense)]
    : [stat('rangedAttack', weapon.attack), stat('drawTime', weapon.drawTime)]),
  stat('damage', weapon.damage.label),
  stat('reach', weapon.reach),
];

/**
 * Cards for the equipped weapons in the combat tab: NW then HW, each with its weapon or empty;
 * a two-handed weapon is a single 'both' card instead.
 */
export function prepareEquippedWeapons(system: CharacterDataModel) {
  const weapons: DerivedWeapon[] = [...system.meleeWeapons, ...system.rangedWeapons];
  const card = (
    slot: 'main' | 'off' | 'both',
    label: string,
    icon: string,
    weapon: DerivedWeapon | undefined,
  ) => ({ slot, label, icon, weapon, stats: weapon ? statsOf(weapon) : [] });

  const both = weapons.find((w) => w.hand === 'both');
  if (both) return [card('both', `${COMBAT}.bothHands`, 'fa-solid fa-hands', both)];

  return [
    card('off', `${COMBAT}.offHand`, 'fa-solid fa-hand fa-flip-horizontal', weapons.find((w) => w.hand === 'off')),
    card('main', `${COMBAT}.mainHand`, 'fa-solid fa-hand', weapons.find((w) => w.hand === 'main')),
  ];
}
