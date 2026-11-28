import type { ConcreteKeys, Identity, InexactPartial, ValueOf } from "#utils";
import type { PrimarySpriteMesh } from "#client/canvas/primary/_module.d.mts";
import type { CanvasAnimation } from "#client/canvas/animation/_module.d.mts";
import type { Wall } from "#client/canvas/placeables/_module.d.mts";

/**
 * A special subclass of {@linkcode PrimarySpriteMesh} used to render an interactive door.
 */
declare class DoorMesh extends PrimarySpriteMesh {
  /**
   * Construct a DoorMesh. Call {@link DoorMesh.initialize | `initialize`} after construction to prepare
   * its animation and rendered state.
   * @remarks Since v14.371 the constructor reads only `style` and no longer configures the mesh, so the
   * animation options moved to {@link DoorMesh.initialize | `initialize`}. `texture` and `object` stay
   * required here, because {@link DoorMesh.initialize | `initialize`} cannot run without them.
   */
  constructor(options: DoorMesh.ConstructorOptions);

  /**
   * The possible rendering styles for a door mesh.
   * @remarks Frozen.
   */
  static DOOR_STYLES: Readonly<DoorMesh.DoorStyles>;

  /**
   * The original position of the door in its resting CLOSED state.
   * @internal
   */
  protected _closedPosition: DoorMesh.StateSnapshot;

  /**
   * The currently rendered position of the door.
   * @internal
   */
  protected _animatedPosition: DoorMesh.StateSnapshot;

  /**
   * An amount of pixel padding surrounding the door texture.
   */
  texturePadding: number;

  /**
   * The identifier for this door animation.
   */
  get animationId(): string;

  /**
   * The resolved animation options and callbacks. Available after initialization.
   * @remarks Added in v14.371.
   */
  get animationConfig(): Readonly<Required<DoorMesh.AnimationConfiguration>>;

  /**
   * The rendering style of this door mesh.
   * @remarks Added in v14.371.
   */
  get doorStyle(): DoorMesh.DoorStyle;

  /**
   * Configure and initialize the DoorMesh.
   * Call this after construction so that subclass fields exist before any overridable methods run.
   * Reinitializing cancels the current animation and resets the closed position and animation state.
   * @remarks Despite all properties of {@linkcode DoorMesh.AnimationConfiguration} being optional, `animation`
   * lacks a `={}` default, so you must pass at least an empty object.
   *
   * Fires the `configure` and `refresh` events on the mesh.
   */
  initialize(animation: DoorMesh.AnimationConfiguration): void;

  /**
   * Initialize animation parameters after applying the closed door pose.
   * @remarks Added in v14.371. Calls the `initialize` callback of the animation config.
   */
  protected _initializeAnimation(open: boolean): void;

  /**
   * Compute the door's position and appearance when closed.
   * @remarks Added in v14.371 as a protected extension point. Was the private `##getClosedPosition`.
   */
  protected _getClosedPosition(config?: DoorMesh.AnimationConfiguration): DoorMesh.StateSnapshot;

  /**
   * Apply the current animation state and rendering adjustments to the mesh.
   * This does not advance the animation or change its stored values.
   * The mesh must have been initialized before calling this method.
   * @remarks Added in v14.371 as a public extension point. Was the private `##refresh`.
   *
   * Returns early, without an effect, if the mesh is destroyed. Fires the `refresh` event otherwise.
   */
  refresh(): this;

  /**
   * Copy the current animation state for rendering.
   * Override this method to adjust the copy returned by super, for example to apply parallax.
   * @remarks Added in v14.371. Do not change the stored animation state or advance effects here;
   * repeated refreshes must give the same result.
   */
  protected _getRenderState(): DoorMesh.StateSnapshot;

  /**
   * Run the callback before opening or closing the door.
   * @remarks Added in v14.371. Calls the `preAnimate` callback of the animation config.
   */
  protected _prepareAnimation(open: boolean): Promise<void> | void;

  /**
   * Prepare the attributes for the requested opening or closing animation.
   * @remarks Added in v14.371. Calls the `animate` callback of the animation config.
   */
  protected _getAnimationAttributes(open: boolean): CanvasAnimation.Attribute[];

  /**
   * Run the animation completion callback, including after external cancellation.
   * This is not called during initialization or after the animation is replaced or the mesh is destroyed.
   * @remarks Added in v14.371. Calls the `postAnimate` callback of the animation config. A callback which
   * changes animation state must refresh it itself.
   */
  protected _finalizeAnimation(open: boolean): Promise<void> | void;

  /**
   * Animate the door toward the requested open or closed state.
   * The mesh must have been initialized before calling this method.
   * @param open - Whether to open the door. Defaults to the wall's current state.
   * @returns Whether the animation and its completion callback finished without being replaced.
   * @remarks Returned `Promise<void>` before v14.371.
   */
  animate(open?: boolean): Promise<boolean>;

  /** @remarks Terminates any running animation before the `super` call. */
  override destroy(options?: PIXI.IDestroyOptions | boolean): void;

  /**
   * Configure the `"swing"` animation.
   * @remarks A valid {@linkcode CONFIG.Wall.DoorAnimationFunction}
   */
  static animateSwing(this: DoorMesh, open: boolean): CanvasAnimation.Attribute[];

  /**
   * Configure the `"ascend"` animation.
   * @remarks A valid {@linkcode CONFIG.Wall.DoorAnimationFunction}
   */
  static animateAscend(this: DoorMesh, open: boolean): CanvasAnimation.Attribute[];

  /**
   * Special initialization needed for descending door types.
   * @remarks A valid {@linkcode CONFIG.Wall.DoorAnimationHook}
   */
  static initializeDescend(this: DoorMesh, open: boolean): void;

  /**
   * When closing a descending door, shift its elevation to the foreground before animation.
   * @remarks A valid {@linkcode CONFIG.Wall.DoorAnimationHook}
   */
  static preAnimateDescend(this: DoorMesh, open: boolean): Promise<void>;

  /**
   * Configure the `"descend"` animation.
   * @remarks A valid {@linkcode CONFIG.Wall.DoorAnimationFunction}
   */
  static animateDescend(this: DoorMesh, open: boolean): CanvasAnimation.Attribute[];

  /**
   * When opening a descending door, shift its elevation to the background after animation.
   * @remarks A valid {@linkcode CONFIG.Wall.DoorAnimationHook}
   */
  static postAnimateDescend(this: DoorMesh, open: boolean): Promise<void>;

  /**
   * Configure the `"slide"` animation.
   * @remarks A valid {@linkcode CONFIG.Wall.DoorAnimationFunction}
   */
  static animateSlide(this: DoorMesh, open: boolean): CanvasAnimation.Attribute[];

  #DoorMesh: true;
}

declare namespace DoorMesh {
  interface Any extends AnyDoorMesh {}
  interface AnyConstructor extends Identity<typeof AnyDoorMesh> {}

  /**
   * @remarks Foundry types {@linkcode AnimationConfiguration.style | style} as required at construction, but it gets passed
   * to `##configure` via {@linkcode DoorMesh.initialize | #initialize}, where it has a default applied
   */
  interface ConstructorOptions extends Omit<PrimarySpriteMesh.ConstructorOptions, "object" | "texture"> {
    /**
     * The rendering style of the door mesh.
     * @remarks Since v14.371 this is the only door option the constructor reads. The remaining
     * {@linkcode DoorMesh.AnimationConfiguration} members moved to
     * {@link DoorMesh.initialize | `DoorMesh#initialize`}.
     */
    style?: DoorStyle | undefined;

    /**
     * Texture passed to the SpriteMesh.
     * @remarks Required for {@linkcode DoorMesh}, as the constructor calls `##configure` which calls `##getClosedPosition`
     * which assumes a valid {@linkcode DoorMesh.texture | this.texture}
     */
    texture: PIXI.Texture;

    /**
     * @remarks This is technically inherited from {@linkcode PrimarySpriteMesh.ConstructorOptions.object}, which is much wider,
     * but by usage this class requires {@linkcode Wall}s. Required because `##configure` assumes it can call its
     * {@linkcode Wall.isOpen | isOpen} method.
     *
     * See {@linkcode foundry.canvas.primary.PrimaryCanvasObjectMixin.AnyMixed.object | PrimaryCanvasObject#object}
     */
    object: Wall.Implementation;
  }

  type ConfiguredAnimationType = ConcreteKeys<typeof CONFIG.Wall.animationTypes>;

  /** @internal */
  type _AnimationConfiguration = InexactPartial<{
    /**
     * @defaultValue `1`
     * @remarks
     * - For `swing` and `swivel` this is rotation direction: `1` for clockwise, `-1` counter-clockwise (pivoting from the
     * {@linkcode Wall.edge.a | a} endpoint of the edge for `swing`, and the midpoint for `swivel`)
     * - For `slide`, `1` slides towards `a` , `-1` away
     * - For `ascend` and `descend` it has no effect
     */
    direction: -1 | 1;

    /**
     * @defaultValue `false`
     * @remarks Is this mesh part of a double door pair?
     */
    double: boolean;

    /**
     * @defaultValue `500`
     * @remarks Animation time in milliseconds
     *
     * The claimed default is the value in the configs for `swivel`, `slide`, and `swing` in {@linkcode CONFIG.Wall.animationTypes},
     * but the default of the {@linkcode WallDocument.AnimationData.duration | WallDocument#animation#duration} field is `750`
     */
    duration: number;

    /**
     * @defaultValue `false`
     * @remarks Flip the texture along the axis of the door?
     */
    flip: boolean;

    /**
     * A multiplier between 0 and 2 that modifies how much the door moves when animating.
     * For example for a swinging door, more strength produces a wider open angle. For a
     * sliding door, more strength causes the door to slide farther.
     * @defaultValue `1.0`
     * @remarks
     * - For `swing` and `swivel` it's a linear scale from 0 (no movement) to 2 (180 degrees)
     * - For `slide` it's door-lengths shifted
     * - For `ascend` and `descend` it affects how much the texture grows/shrinks, and for `ascend`
     * it also affects the texture `alpha` (down to a minimum of `0.5` at strength `2.0`)
     */
    strength: number;

    /**
     * @defaultValue `"swing"`
     * @remarks Will also use `"swing"` as fallback if an invalid value is passed at runtime; {@linkcode WallDocument.AnimationData.type | Wall#animation#type}
     * is not constrained by `choices`, so it will persist currently-invalid `type`s until updated
     */
    type: ConfiguredAnimationType;

    /** @remarks Default depends on the value of `double`; `"doubleL"` if truthy, `"single"` otherwise */
    style: DoorStyle;
  }>;

  /**
   * @remarks The Foundry typedef has `config` and `style` as required properties, but that is for the type of `DoorMesh##animation`,
   * after the object's passed through `##configure` and had defaults applied. Since there's no public access to that property, this
   * interface is typed for input, with everything optional.
   *
   * `config` always gets set to {@linkcode CONFIG.Wall.animationTypes | CONFIG.Wall.animationTypes[type]}, regardless of input, so it
   * is not included here.
   *
   * See {@linkcode WallDocument.AnimationData}
   */
  interface AnimationConfiguration extends _AnimationConfiguration {}

  interface DoorStyles {
    SINGLE: "single";
    DOUBLE_LEFT: "doubleL";
    DOUBLE_RIGHT: "doubleR";
  }

  type DoorStyle = ValueOf<DoorStyles>;

  interface StateSnapshot {
    x: number;
    y: number;
    elevation: number;
    sort: number;
    rotation: number;
    scaleX: number;
    scaleY: number;
    tint: number;
    alpha: number;
  }
}

export default DoorMesh;

declare abstract class AnyDoorMesh extends DoorMesh {
  constructor(...args: never);
}
