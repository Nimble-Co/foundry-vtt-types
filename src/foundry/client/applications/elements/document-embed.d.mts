/**
 * A custom HTMLElement that is used to wrap enriched content that requires additional interactivity.
 */
export default class HTMLDocumentEmbedElement extends HTMLElement {
  /**
   * The HTML tag named used by this element.
   * @defaultValue `"document-embed"`
   */
  static tagName: string;

  /**
   * Invoke the Document#onEmbed callback when it is added to the DOM.
   */
  connectedCallback(): void;

  /**
   * @remarks Added in v14.371. Aborts the signal that
   * {@link HTMLDocumentEmbedElement.connectedCallback | `connectedCallback`} passed to
   * {@linkcode foundry.abstract.Document.onEmbed | Document#onEmbed}.
   */
  disconnectedCallback(): void;
}
