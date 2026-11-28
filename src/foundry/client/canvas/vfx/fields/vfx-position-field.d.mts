import type { Identity } from "#utils";
import type { fields } from "#common/data/_module.d.mts";
import type VFXPointField from "./vfx-point-field.d.mts";

/**
 * A specialized subclass of SchemaField which positions a sprite.
 * More than just a point; contains elevation, sort, rotation, and scale behaviors needed to define transforms.
 * Each control point of a {@linkcode foundry.canvas.vfx.VFXPath | VFXPath} is a position, and along a path an omitted
 * value holds the prior point's value.
 * @remarks Added in v14.371.
 */
declare class VFXPositionField<
  const Options extends fields.SchemaField.Options<VFXPositionField.Schema> = VFXPositionField.DefaultOptions,
> extends fields.SchemaField<VFXPositionField.Schema, Options> {
  /** @remarks The constructor forces `required: true` and `nullable: false` unless `options` override them. */
  constructor(options?: Options, context?: fields.DataField.ConstructionContext);
}

declare namespace VFXPositionField {
  interface Any extends VFXPositionField<any> {}
  interface AnyConstructor extends Identity<typeof VFXPositionField> {}

  /** The options that the constructor applies before the passed `options`. */
  type DefaultOptions = fields.SchemaField.DefaultOptions & { required: true; nullable: false };

  interface Schema extends fields.DataSchema {
    /** The x coordinate */
    x: fields.NumberField<{ required: true; nullable: false }>;

    /** The y coordinate */
    y: fields.NumberField<{ required: true; nullable: false }>;

    /** The elevation */
    elevation: fields.NumberField<{ required: false; nullable: false }>;

    /** The rotation in radians; along a path, the heading where omitted */
    rotation: fields.NumberField<{ required: false; nullable: false }>;

    /** A multiplier of the sprite's own scale on each axis */
    scale: VFXPointField<{ required: false }>;

    /** The sort order within the elevation */
    sort: fields.NumberField<{ required: false; nullable: false }>;

    /** The sort layer, a value of {@linkcode foundry.canvas.groups.PrimaryCanvasGroup.SORT_LAYERS} */
    sortLayer: fields.NumberField<{ required: false; nullable: false }>;
  }
}

export default VFXPositionField;
