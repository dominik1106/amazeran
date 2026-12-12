import {
  ATTRIBUTE_KEYS,
  ATTRIBUTES,
  type AttributeKey,
} from '../../config/attributes.config';
import type { AttributesField } from '../../fields/attributes.fields';

/**
 * Builds the per-attribute render data for a sheet, in the order of `ATTRIBUTES`.
 * Shared by every actor sheet whose data model uses `makeAttributesField`.
 */
export const prepareAttributes = (
  fields: AttributesField['fields'],
  values: Record<AttributeKey, number>,
) =>
  ATTRIBUTE_KEYS.map((key) => ({
    key,
    field: fields[key],
    value: values[key],
    name: `system.attributes.${key}`,
    label: ATTRIBUTES[key].label,
    abbr: ATTRIBUTES[key].abbr,
  }));
