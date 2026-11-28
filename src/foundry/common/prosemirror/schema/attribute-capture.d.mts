import type { DOMOutputSpec, MarkSpec, NodeSpec } from "prosemirror-model";

/**
 * A class responsible for injecting attribute capture logic into the ProseMirror schema.
 */
declare class AttributeCapture {
  constructor();

  /**
   * Augments the schema definition to allow each node or mark to capture all the attributes
   * on an element and preserve them when re-serialized back into the DOM.
   * @param spec - The schema specification
   */
  attributeCapture(spec: NodeSpec | MarkSpec): DOMOutputSpec;

  /**
   * Whether a given URL uses an allowed scheme.
   * @remarks Added in v14.371 with the ProseMirror attribute hardening.
   * @internal
   */
  static _isAllowedURL(url: string | null): boolean;

  /**
   * Validate captured attributes against the list of allowed attributes and prevent attempts to
   * preserve a managed attribute.
   * @param preserved - The preserved attributes.
   * @param managed   - Attributes managed by the node.
   * @throws A `RangeError` if `preserved` is not a plain object, or if an attribute may not be
   * preserved.
   * @remarks Added in v14.371 with the ProseMirror attribute hardening.
   * @internal
   */
  _validateCaptured(preserved: Record<string, string>, managed?: AttributeCapture.ManagedAttributesSpec): void;

  #AttributeCapture: true;
}

declare namespace AttributeCapture {
  interface AllowedAttributeConfiguration {
    /** The set of exactly-matching attribute names. */
    attrs: Set<string>;

    /** A list of wildcard allowed prefixes for attributes. */
    wildcards: string[];
  }

  interface ManagedAttributesSpec {
    /** A list of managed attributes. */
    attributes: string[];

    /** A list of CSS property names that are managed as inline styles. */
    styles: string[];

    /** A list of managed class names. */
    classes: string[];
  }
}

export default AttributeCapture;
