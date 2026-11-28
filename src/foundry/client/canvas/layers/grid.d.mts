import type { HandleEmptyObject, Identity, NullishProps, RemoveIndexSignatures } from "#utils";
import type { GridShader } from "#client/canvas/rendering/shaders/_module.d.mts";
import type { GridMesh, GridHighlight } from "#client/canvas/containers/_module.d.mts";
import type { CanvasLayer } from "#client/canvas/layers/_module.d.mts";

declare module "#configuration" {
  namespace Hooks {
    interface CanvasLayerConfig {
      GridLayer: GridLayer.Any;
    }
  }
}

/**
 * A CanvasLayer responsible for drawing a square grid
 */
declare class GridLayer extends CanvasLayer {
  /**
   * The grid mesh.
   * @defaultValue `undefined`
   * @remarks Only `undefined` prior to first draw
   */
  mesh: GridMesh | undefined;

  /**
   * The Grid Highlight container
   * @defaultValue `undefined`
   * @remarks Only `undefined` prior to first draw
   */
  highlight: PIXI.Container | undefined;

  /**
   * Map named highlight layers
   * @defaultValue `{}`
   */
  highlightLayers: Record<string, GridHighlight>;

  /**
   * @defaultValue
   * ```js
   * foundry.utils.mergeObject(super.layerOptions, {name: "grid"});
   * ```
   */
  static override get layerOptions(): GridLayer.LayerOptions;

  /**
   * @remarks Due to the grid rework in v12 this points to a BaseGrid subclass rather than a GridLayer instance,
   *          however to avoid inheritance-based issues this is left as the intended GridLayer instance
   * @privateRemarks This is not overridden in foundry but reflects the real behavior.
   */
  static get instance(): GridLayer;

  override options: GridLayer.LayerOptions;

  protected override _draw(options: HandleEmptyObject<GridLayer.DrawOptions>): Promise<void>;

  /**
   * @remarks Added in v14.371. Clears the highlight layers and destroys the children of
   * {@link GridLayer.highlight | `highlight`} before the `super` call.
   */
  protected override _tearDown(options: HandleEmptyObject<GridLayer.TearDownOptions>): Promise<void>;

  /**
   * Creates the grid mesh.
   */
  protected _drawMesh(): Promise<GridMesh>;

  /**
   * Initialize the grid mesh appearance and configure the grid shader.
   * @remarks All the properties of `options` are optional, but it lacks an `={}` default so an object must be passed, even if empty
   */
  initializeMesh(options: GridLayer.InitializeMeshOptions): void;

  /**
   * Define a new Highlight graphic
   * @param name - The name for the referenced highlight layer
   */
  addHighlightLayer(name: string): GridHighlight;

  /**
   * Clear a specific Highlight graphic
   * @param name - The name for the referenced highlight layer
   */
  clearHighlightLayer(name: string): void;

  /**
   * Destroy a specific Highlight graphic
   * @param name - The name for the referenced highlight layer
   */
  destroyHighlightLayer(name: string): void;

  /**
   * Obtain the highlight layer graphic by name
   * @param name - The name for the referenced highlight layer
   */
  getHighlightLayer(name: string): GridHighlight | undefined;

  /**
   * Add highlighting for a specific grid position to a named highlight graphic
   * @param name    - The name for the referenced highlight layer
   * @param options - Options for the grid position that should be highlighted
   * @remarks Despite being an `={}` parameter, `options` is required, as not providing `x` or `y` produces `NaN`s
   * or puts garbage data into the associated `GridHightlightLayer`, depending on the current grid type
   */
  highlightPosition(name: string, options: GridLayer.HighlightPositionOptions): void;
}

declare namespace GridLayer {
  interface Any extends AnyGridLayer {}
  interface AnyConstructor extends Identity<typeof AnyGridLayer> {}

  interface DrawOptions extends CanvasLayer.DrawOptions {}

  interface TearDownOptions extends CanvasLayer.TearDownOptions {}

  interface LayerOptions extends CanvasLayer.LayerOptions {
    name: "grid";
  }

  /** @internal */
  type _InitializeMeshOptions = NullishProps<{
    /** The grid style */
    style: ConfiguredGridStyles;
  }>;

  interface InitializeMeshOptions
    extends _InitializeMeshOptions, Pick<GridMesh.InitializationMeshData, "thickness" | "color" | "alpha"> {}

  /** @internal */
  type _HighlightPositionOptions = NullishProps<{
    /**
     * @defaultValue `0x33BBFF`
     * @remarks This value eventually ends up at `PIXI.Graphics#normalizeColor()`, which handles `null` as `0` (black)
     */
    color: PIXI.ColorSource | Color;

    /**
     * The border color of the highlight
     * @defaultValue `null`
     * @remarks If `null`, no border will be drawn.
     */
    border: PIXI.ColorSource | Color;

    /**
     * The opacity of the highlight
     * @defaultValue `0.25`
     * @remarks The above is only a parameter default; `PIXI.Graphics#normalizeColor()` will replace `null` with `1`
     */
    alpha: number;

    /**
     * A predefined shape to highlight
     * @defaultValue `null`
     * @remarks Must be provided on gridless scenes or highlighting will fail quietly
     */
    shape: PIXI.IShape;
  }>;

  interface HighlightPositionOptions extends _HighlightPositionOptions {
    /**
     * The x-coordinate of the highlighted position
     * @remarks Required despite Foundry marking it optional. If omitted on gridless will produce `NaN`s,
     * and on other grid types will insert garbage data into the associated `GridHighlightLayer`
     */
    x: number;

    /**
     * The y-coordinate of the highlighted position
     * @remarks Required despite Foundry marking it optional. If omitted on gridless will produce `NaN`s,
     * and on other grid types will insert garbage data into the associated `GridHighlightLayer`
     */
    y: number;
  }

  /** @internal */
  type _GridStyle = NullishProps<{
    /** @defaultValue `GridShader` */
    shaderClass: GridShader.AnyConstructor;

    /** @defaultValue `{}` */
    shaderOptions: NullishProps<{
      /**
       * @defaultValue `0`
       * @remarks Gets applied to the constructed shaderClass instance's `uniforms`.
       *
       * @privateRemarks It's unclear if this is actually representing an enum value or not, so it's been left as `number`.
       */
      style: number;
    }>;
  }>;

  interface GridStyle extends _GridStyle {
    /** @remarks A localization key to display in the Configure Scene sheet */
    label: string;
  }

  type ConfiguredGridStyles = keyof RemoveIndexSignatures<CONFIG["Canvas"]["gridStyles"]>;
}

export default GridLayer;

declare abstract class AnyGridLayer extends GridLayer {
  constructor(...args: never);
}
