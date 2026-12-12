import { HIT_ZONES, type HitZoneKey } from '../../config/hit-zones.config';

const { NumberField, SchemaField } = foundry.data.fields;

/** Allgemein first, then the zones in HIT_ZONES order. */
export const PROTECTION_KEYS: HitZoneKey[] = [
  'general',
  ...(Object.keys(HIT_ZONES) as HitZoneKey[]).filter((key) => key !== 'general'),
];

const makeProtectionValueField = (key: HitZoneKey) =>
  new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 0,
    min: 0,
    // Reuses the zone names; an explicit label wins over LOCALIZATION_PREFIXES.
    label: HIT_ZONES[key].label,
  });

/** RS ("Rüstungsschutz") per hit zone, plus the general RS used without the zone system. */
export const makeProtectionField = () =>
  new SchemaField(
    Object.fromEntries(
      PROTECTION_KEYS.map((key) => [key, makeProtectionValueField(key)]),
    ) as Record<HitZoneKey, ReturnType<typeof makeProtectionValueField>>,
  );
