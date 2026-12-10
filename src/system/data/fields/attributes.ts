import {
  ATTRIBUTE_KEYS,
  ATTRIBUTES,
  type AttributeKey,
} from '../../config/attributes';

const { NumberField, SchemaField, StringField } = foundry.data.fields;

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

const attributeChoices = () =>
  Object.fromEntries(
    Object.entries(ATTRIBUTES).map(([key, { abbr }]) => [key, abbr]),
  ) as Record<AttributeKey, string>;

export const makeAttributeChoiceField = (initial: AttributeKey) =>
  new StringField({
    required: true,
    nullable: false,
    blank: false,
    initial,
    choices: attributeChoices,
  });
