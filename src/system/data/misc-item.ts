import { PhysicalItemModel, physicalItemFields } from './physical-items';

const defineSchema = () => ({
  ...physicalItemFields(),
});

export type MiscItemSchema = ReturnType<typeof defineSchema>;

/** A plain physical item without special rules ("Gegenstand"). */
export class MiscItemModel extends PhysicalItemModel<MiscItemSchema> {
  static override defineSchema() {
    return defineSchema();
  }
}
