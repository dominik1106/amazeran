/**
 * Build a `choices` record for a StringField from a config object,
 * e.g. `{ MU: { abbr: '…MU.abbr' } }` → `{ MU: '…MU.abbr' }`.
 */
export const toChoices = <
  K extends string,
  P extends string,
  T extends Record<K, Record<P, string>>,
>(
  config: T,
  property: P,
) =>
  Object.fromEntries(
    Object.entries<Record<P, string>>(config).map(([key, entry]) => [
      key,
      entry[property],
    ]),
  ) as Record<keyof T & string, string>;
