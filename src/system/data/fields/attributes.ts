import {
  ATTRIBUTE_KEYS,
  ATTRIBUTES,
  type AttributeKey,
} from '../../config/attributes';

const { NumberField, SchemaField } = foundry.data.fields;

const makeAttributeField = (key: AttributeKey) =>
  new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 0,
    label: ATTRIBUTES[key].label,
  });

export const makeAttributesField = () =>
  new SchemaField(
    Object.fromEntries(
      ATTRIBUTE_KEYS.map((key) => [key, makeAttributeField(key)]),
    ) as Record<AttributeKey, ReturnType<typeof makeAttributeField>>,
  );

export type AttributesField = ReturnType<typeof makeAttributesField>;
