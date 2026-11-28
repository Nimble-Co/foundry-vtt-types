import type VFXPath from "../vfx-path.d.mts";
import type { VFXPathOptions, VFXPosition } from "../_types.d.mts";

/**
 * Generate a smooth path through every waypoint using a Catmull-Rom spline of cubic hermite segments.
 * @param waypoints - Explicit waypoints the path passes through
 * @param params    - Spline interpolation parameters (default: `{}`)
 * @returns A generated spline path
 * @remarks Added in v14.371. Registered as `CONFIG.Canvas.vfx.paths.spline`.
 */
export default function splinePath(
  waypoints: VFXPosition[],
  params?: Pick<VFXPathOptions, "step" | "stepElevation"> & Record<string, unknown>,
): VFXPath;

/**
 * Generate cubic hermite spline points between a waypoint and the next, tangent at each to the line between its
 * neighbors, so that consecutive segments join without a corner.
 * @param waypoints - Every waypoint of the spline
 * @param index     - The index of the waypoint which starts the segment
 * @param options   - Configuration options (default: `{}`)
 * @returns Array of path points, each giving its control position along the waypoints
 * @remarks Added in v14.371.
 */
export function generateSplinePoints(
  waypoints: VFXPosition[],
  index: number,
  options?: {
    /** Number of points to generate (default: half of distance in pixels) */
    numPoints?: number | undefined;

    /**
     * Scaling factor for tangent vectors. Determines how curvy the spline is
     * @defaultValue `1`
     */
    tangentScale?: number | undefined;

    /**
     * An array of auxiliary parameter names
     * @defaultValue `["control"]`
     */
    auxiliary?: string[] | undefined;
  },
): VFXPosition[];
