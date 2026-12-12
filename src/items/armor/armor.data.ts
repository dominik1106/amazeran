import { makeProtectionField } from './protection.fields';
import { PhysicalItemModel, physicalItemFields } from '../physical/physical.data';

const { BooleanField, NumberField } = foundry.data.fields;

const defineSchema = () => ({
  ...physicalItemFields(),
  protection: makeProtectionField(),
  /** BE ("Belastung"). */
  encumbrance: new NumberField({
    required: true,
    nullable: false,
    integer: true,
    initial: 0,
    min: 0,
  }),
  /** Only worn armor counts towards the character's RS. */
  worn: new BooleanField({ required: true, initial: false }),
});

export type ArmorSchema = ReturnType<typeof defineSchema>;

/** A piece of armor ("Rüstung"). */
export class ArmorDataModel extends PhysicalItemModel<ArmorSchema> {
  static override LOCALIZATION_PREFIXES = [
    ...PhysicalItemModel.LOCALIZATION_PREFIXES,
    'AMAZERAN.Armor',
  ];

  static override defineSchema() {
    return defineSchema();
  }
}
