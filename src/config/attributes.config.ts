import { toChoices } from './choices.config';

export const ATTRIBUTES = {
  MU: {
    label: 'AMAZERAN.Attribute.MU.label',
    abbr: 'AMAZERAN.Attribute.MU.abbr',
  },
  KL: {
    label: 'AMAZERAN.Attribute.KL.label',
    abbr: 'AMAZERAN.Attribute.KL.abbr',
  },
  IN: {
    label: 'AMAZERAN.Attribute.IN.label',
    abbr: 'AMAZERAN.Attribute.IN.abbr',
  },
  CH: {
    label: 'AMAZERAN.Attribute.CH.label',
    abbr: 'AMAZERAN.Attribute.CH.abbr',
  },
  FF: {
    label: 'AMAZERAN.Attribute.FF.label',
    abbr: 'AMAZERAN.Attribute.FF.abbr',
  },
  GE: {
    label: 'AMAZERAN.Attribute.GE.label',
    abbr: 'AMAZERAN.Attribute.GE.abbr',
  },
  KO: {
    label: 'AMAZERAN.Attribute.KO.label',
    abbr: 'AMAZERAN.Attribute.KO.abbr',
  },
  KK: {
    label: 'AMAZERAN.Attribute.KK.label',
    abbr: 'AMAZERAN.Attribute.KK.abbr',
  },
} as const;

export type AttributeKey = keyof typeof ATTRIBUTES;
export const ATTRIBUTE_KEYS = Object.keys(ATTRIBUTES) as AttributeKey[];

/** Narrows an untrusted string (e.g. from a `data-key` attribute) to an attribute key. */
export const isAttributeKey = (key: unknown): key is AttributeKey =>
  typeof key === 'string' && Object.hasOwn(ATTRIBUTES, key);

/** Dropdown choices: the abbreviation (MU, KL, …) for each attribute. */
export const ATTRIBUTE_CHOICES = toChoices(ATTRIBUTES, 'abbr');
