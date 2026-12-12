import type { AttributeKey } from './attributes.config';

type HitZone = {
  label: string;
  icon: string;
  /** The W6 result that hits this zone; null = not rolled for (Allgemein). */
  roll: number | null;
  /** The attribute the Wundschmerz check is made with. */
  attribute: AttributeKey;
  /** What happens when the check fails. */
  effect: string | null;
};

/** Hit zones for Wundschmerz. Order = order in the template; the figure layout comes from CSS. */
export const HIT_ZONES = {
  head: {
    label: 'AMAZERAN.HitZone.head',
    icon: 'fa-solid fa-head-side',
    roll: 6,
    attribute: 'MU',
    effect: 'AMAZERAN.HitZone.Effect.stunned',
  },
  chest: {
    label: 'AMAZERAN.HitZone.chest',
    icon: 'fa-solid fa-lungs',
    roll: 5,
    attribute: 'KO',
    effect: 'AMAZERAN.HitZone.Effect.organ',
  },
  belly: {
    label: 'AMAZERAN.HitZone.belly',
    icon: 'fa-solid fa-stomach',
    roll: 4,
    attribute: 'KO',
    effect: 'AMAZERAN.HitZone.Effect.organ',
  },
  swordArm: {
    label: 'AMAZERAN.HitZone.swordArm',
    icon: 'fa-solid fa-sword',
    roll: 3,
    attribute: 'KK',
    effect: 'AMAZERAN.HitZone.Effect.disarmed',
  },
  shieldArm: {
    label: 'AMAZERAN.HitZone.shieldArm',
    icon: 'fa-solid fa-shield-halved',
    roll: 2,
    attribute: 'KK',
    effect: 'AMAZERAN.HitZone.Effect.disarmed',
  },
  legs: {
    label: 'AMAZERAN.HitZone.legs',
    icon: 'fa-solid fa-boot',
    roll: 1,
    attribute: 'GE',
    effect: 'AMAZERAN.HitZone.Effect.fall',
  },
  general: {
    label: 'AMAZERAN.HitZone.general',
    icon: 'fa-solid fa-person',
    roll: null,
    attribute: 'KO',
    effect: 'AMAZERAN.HitZone.Effect.stunned',
  },
} as const satisfies Record<string, HitZone>;

export type HitZoneKey = keyof typeof HIT_ZONES;

export const isHitZoneKey = (key: unknown): key is HitZoneKey =>
  typeof key === 'string' && Object.hasOwn(HIT_ZONES, key);

/** Every Wundschmerz check: an attribute check against 20, with 1W20 unless changed in the dialog. */
export const WOUND_PAIN_CHECK = { difficulty: 20, dice: 1 } as const;
