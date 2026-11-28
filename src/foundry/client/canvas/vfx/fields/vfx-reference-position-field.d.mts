import type { Identity } from "#utils";
import type { fields } from "#common/data/_module.d.mts";
import type { VFXPosition } from "../_types.d.mts";
import type VFXReferenceObjectField from "./vfx-reference-object-field.d.mts";

/**
 * A specialized subclass of VFXReferenceObjectField that specifically deals with positions.
 * A referenced object supplies the point, elevation, and draw order only: a document's rotation is in degrees and its
 * scale has another meaning, so rotation and scale come only from a literal position.
 * @remarks Added in v14.371.
 *
 * @example Resolve a position just above a Token, ignoring its rotation.
 * ```js
 * const position = new VFXReferencePositionField();
 * const unresolvedValue = {reference: "token", deltas: {elevation: 1}};
 * const references = {token: tokenDocument}; // Suppose x=1000, y=2000, elevation=5, sort=3, rotation=90
 * const resolvedObject = position.resolve(unresolvedValue, references);
 * // {x: 1000, y: 2000, elevation: 6, sort: 3, sortLayer: undefined}
 * ```
 */
declare class VFXReferencePositionField extends VFXReferenceObjectField<VFXPosition> {
  constructor(options?: fields.DataField.Options.Any, context?: fields.DataField.ConstructionContext);

  /**
   * @remarks Deletes `rotation` and `scale` from the resolved position when the value is a reference,
   * because a referenced document's rotation is in degrees and its scale has another meaning.
   */
  override resolve(value: unknown, references: Record<string, unknown>): VFXPosition;
}

declare namespace VFXReferencePositionField {
  interface Any extends VFXReferencePositionField {}
  interface AnyConstructor extends Identity<typeof VFXReferencePositionField> {}
}

export default VFXReferencePositionField;
