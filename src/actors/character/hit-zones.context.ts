import { ATTRIBUTES } from '../../config/attributes.config';
import { HIT_ZONES, type HitZoneKey } from '../../config/hit-zones.config';

const escape = foundry.utils.escapeHTML;

type WoundThresholds = Record<HitZoneKey, { ws: number; rs: number; total: number }>;

/** The hit zones for the Wundschmerz figure: WS* to display, and a tooltip with name, W6 result, attribute, WS*, effect. */
export function prepareHitZones(woundThresholds: WoundThresholds) {
  const localize = (key: string) => game.i18n.localize(key);
  return (Object.keys(HIT_ZONES) as HitZoneKey[]).map((key) => {
    const zone: (typeof HIT_ZONES)[HitZoneKey] = HIT_ZONES[key];
    const label = localize(zone.label);
    const details = [
      zone.roll !== null ? `${localize('AMAZERAN.HitZone.roll')} ${zone.roll}` : null,
      localize(ATTRIBUTES[zone.attribute].abbr),
    ].filter(Boolean);
    const { ws, rs, total } = woundThresholds[key];
    const wsLine = game.i18n.format('AMAZERAN.HitZone.woundThreshold', { total, ws, rs });
    const tooltip =
      `<strong>${escape(label)}</strong>` +
      (details.length ? ` (${escape(details.join(', '))})` : '') +
      `<br>${escape(wsLine)}` +
      (zone.effect ? `<br>${escape(localize(zone.effect))}` : '');
    const ariaLabel = `${label}, ${game.i18n.format('AMAZERAN.HitZone.woundThresholdShort', { total })}`;
    return { key, icon: zone.icon, label, ariaLabel, tooltip, ws: total };
  });
}
