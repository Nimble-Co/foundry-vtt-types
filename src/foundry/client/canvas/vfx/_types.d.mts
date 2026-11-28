import type VFXPath from "./vfx-path.d.mts";

export interface VFXComponentData {
  /** The VFX component type. */
  type: string;
}

export interface VFXComponentAnimation {
  setup?: (state: object, params: object) => void;
  animate: (t: number, state: object, params: object) => void;
  tearDown?: (state: object, params: object) => void;
}

export type VFXPathGenerator = (points: VFXPosition[], params: object) => VFXPath;

/**
 * The position of a sprite or other canvas object, as a
 * {@linkcode foundry.canvas.vfx.fields.VFXPositionField | VFXPositionField} describes it. Along a path,
 * an omitted value retains its prior value.
 *
 * @remarks Renamed from `VFXBasePathPoint` in v14.371, which also made `elevation` optional, made
 * `sortLayer` a number, and added `scale`.
 */
export interface VFXPosition {
  /** The x coordinate */
  x: number;

  /** The y coordinate */
  y: number;

  /** The elevation */
  elevation?: number | undefined;

  /** The rotation in radians; along a path, the heading where omitted */
  rotation?: number | undefined;

  /**
   * A multiplier of the sprite's own scale on each axis
   * @remarks Added in v14.371.
   */
  scale?: { x: number; y: number } | undefined;

  /** The sort order within the elevation */
  sort?: number | undefined;

  /**
   * The sort layer, a value of {@linkcode foundry.canvas.groups.PrimaryCanvasGroup.SORT_LAYERS}
   * @defaultValue `PrimaryCanvasGroup.SORT_LAYERS.TOKENS`
   */
  sortLayer?: number | undefined;
}

/**
 * @deprecated Renamed to {@linkcode VFXPosition} in v14.371. This alias keeps existing code compiling
 * and will be removed in a future version.
 */
export type VFXBasePathPoint = VFXPosition;

/**
 * A point along a {@linkcode foundry.canvas.vfx.VFXPath | VFXPath}. Its `control` is its position along
 * the path's control points: a control index plus the fraction toward the next control point.
 */
export interface VFXPathPoint extends VFXPosition {
  rotation: number;
  distance: number;
  index: number;
  elevation: number;
  sort: number;

  /** @remarks Added in v14.371. */
  control: number;
}

/**
 * Options which configure a {@linkcode foundry.canvas.vfx.VFXPath | VFXPath}.
 *
 * Sort and sort layer step to the next control point's value. Rotation turns the short way between
 * control points which both give it, and otherwise follows the heading of the path.
 * @remarks Added in v14.371.
 */
export interface VFXPathOptions {
  /**
   * Control points for points generated between them, each generated point giving its control: a
   * control index plus the fraction toward the next control point. By default, the points are the
   * control points.
   */
  controlPoints?: VFXPosition[] | undefined;

  /**
   * The moment along each control segment, from 0 to 1, at which stepped values change to the next
   * control point's
   * @defaultValue `0`
   */
  step?: number | undefined;

  /**
   * Step elevation with sort and sort layer, rather than blending it
   * @defaultValue `false`
   */
  stepElevation?: boolean | undefined;
}

export interface VFXPositionalSoundData {
  /** Sound source path */
  src: string;

  /** How sound playback aligns with animation, a value in SOUND_ALIGNMENT (default END) */
  align: number;

  /** Playback volume (default 1.0) */
  volume: number;

  /** Local sound radius in distance units (default 60) */
  radius: number;

  /** Whether to apply easing to local sound (default true) */
  easing: boolean;

  /** Whether sound should be constrained by walls (default true) */
  walls: boolean;
}
