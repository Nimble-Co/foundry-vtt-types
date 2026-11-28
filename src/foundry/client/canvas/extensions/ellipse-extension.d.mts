import type { InexactPartial } from "#utils";
import type { Canvas } from "#client/canvas/_module.d.mts";
import * as _PIXI from "pixi.js";

/**
 * Extend {@linkcode _PIXI.Ellipse | PIXI.Ellipse} with new methods.
 * @remarks Added in v14.371. Before then {@linkcode _PIXI.Ellipse | PIXI.Ellipse} had no `toPolygon`
 * method, which made it unusable where the other shapes work.
 */
export default function extendPIXIEllipse(): void;

declare global {
  namespace PIXI {
    interface Ellipse {
      /**
       * Determine the center of the ellipse.
       * Trivial, but used to match center method for other shapes.
       * @remarks `defineProperty`'d with no explicit options
       */
      get center(): PIXI.Point;

      /**
       * Determine if a point is on or nearly on this ellipse.
       * @param point   - Point to test
       * @param epsilon - Tolerated margin of error (default: `1e-08`)
       * @returns Is the point on the ellipse within the allowed tolerance?
       */
      pointIsOn(point: Canvas.Point, epsilon?: number): boolean;

      /**
       * Calculate an x,y point on this ellipse's circumference given an angle.
       *
       * `0`: due east, `π / 2`: due south, `π` or `-π`: due west, `-π/2`: due north
       * @param angle - Angle of the point, in radians
       * @returns The point on the ellipse at the given angle
       */
      pointAtAngle(angle: number): Canvas.Point;

      /**
       * Get all the points for a polygon approximation of this ellipse between two points.
       * The two points can be anywhere in 2d space. The intersection of this ellipse with the line from this
       * ellipse center to the point will be used as the start or end point, respectively.
       * This is used to draw the portion of the ellipse (the arc) between two intersection points on this ellipse.
       * @param a       - Point in 2d space representing the start point
       * @param b       - Point in 2d space representing the end point
       * @param options - Options passed on to the {@linkcode PIXI.Ellipse.pointsForArc | pointsForArc} method
       * @returns An array of points arranged clockwise from start to end
       * @remarks Assigned from {@linkcode PIXI.Circle.pointsBetween | PIXI.Circle#pointsBetween}.
       */
      pointsBetween(a: Canvas.Point, b: Canvas.Point, options?: Ellipse.PointsForArcOptions): Canvas.Point[];

      /**
       * Get the points that would approximate a circular arc along this ellipse, given a starting and ending angle.
       * Points returned are clockwise. If from and to are the same, a full ellipse will be returned.
       * @param fromAngle - Starting angle, in radians. `π` is due north, `π/2` is due east
       * @param toAngle   - Ending angle, in radians
       * @param options   - Options which affect how the ellipse is converted
       * @returns An array of points along the requested arc
       * @remarks Returns an empty array if either `width` or `height` is falsey.
       *
       * The angle convention above is the text of the Foundry source, and it does not agree with the
       * run time: this method takes each point from
       * {@linkcode PIXI.Ellipse.pointAtAngle | pointAtAngle}, so `0` is due east, `π / 2` is due south,
       * `π` or `-π` is due west, and `-π / 2` is due north. The same mismatch is in
       * {@linkcode PIXI.Circle.pointsForArc | PIXI.Circle#pointsForArc}.
       */
      pointsForArc(fromAngle: number, toAngle: number, options?: Ellipse.PointsForArcOptions): Canvas.Point[];

      /**
       * Approximate this {@linkcode _PIXI.Ellipse | PIXI.Ellipse} as a {@linkcode _PIXI.Polygon | PIXI.Polygon}
       * @param options - Options forwarded on to the {@linkcode PIXI.Ellipse.pointsForArc | pointsForArc} method
       * @returns The `Ellipse` expressed as a `PIXI.Polygon`
       * @remarks Assigned from {@linkcode PIXI.Circle.toPolygon | PIXI.Circle#toPolygon}.
       */
      toPolygon(options?: Ellipse.PointsForArcOptions): PIXI.Polygon;

      /**
       * Intersect this {@linkcode _PIXI.Ellipse | PIXI.Ellipse} with a {@linkcode _PIXI.Polygon | PIXI.Polygon}.
       * @param polygon - A `PIXI.Polygon`
       * @param options - Options which configure how the intersection is computed
       * @returns The intersected polygon
       * @remarks Unlike the other shapes this never takes the Weiler-Atherton path; it approximates the
       * ellipse as a polygon and forwards to
       * {@linkcode PIXI.Polygon.intersectPolygon | PIXI.Polygon#intersectPolygon}.
       */
      intersectPolygon(polygon: PIXI.Polygon, options?: Ellipse.IntersectPolygonOptions): PIXI.Polygon;

      /**
       * Intersect this {@linkcode _PIXI.Ellipse | PIXI.Ellipse} with an array of
       * {@linkcode PIXI.Polygon.ClipperPoint | ClipperPoint}s.
       * Convert the ellipse to a {@linkcode _PIXI.Polygon | Polygon} approximation and use
       * {@linkcode PIXI.Polygon.intersectPolygon | intersectPolygon}.
       * @param clipperPoints - Array of `ClipperPoint`s generated by
       *                        {@linkcode PIXI.Polygon.toClipperPoints | PIXI.Polygon#toClipperPoints()}
       * @param options       - Options which configure how the intersection is computed
       * @returns The intersected polygon
       * @remarks Assigned from {@linkcode PIXI.Circle.intersectClipper | PIXI.Circle#intersectClipper}.
       */
      intersectClipper(
        clipperPoints: PIXI.Polygon.ClipperPoint[],
        options?: PIXI.Circle.IntersectClipperOptions,
      ): PIXI.Polygon;
    }

    namespace Ellipse {
      /** @internal */
      type _PointsForArcOptions = InexactPartial<{
        /**
         * The number of points which defines the density of approximation
         * @defaultValue
         * {@linkcode PIXI.Ellipse.approximateVertexDensity | PIXI.Ellipse.approximateVertexDensity(this.width, this.height)}
         */
        density: number;

        /**
         * Whether to include points at the ellipse where the arc starts and ends
         * @defaultValue `true`
         */
        includeEndpoints: boolean;
      }>;

      interface PointsForArcOptions extends _PointsForArcOptions {}

      interface IntersectPolygonOptions
        extends PIXI.Rectangle.ClipperLibIntersectPolygonOptions, Pick<PointsForArcOptions, "density"> {}
    }

    class Ellipse extends _PIXI.Ellipse {
      /**
       * The recommended vertex density for the regular polygon approximation of an ellipse of a given radius.
       * Small radius ellipses have fewer vertices. The returned value will be rounded up to the nearest integer.
       * See the formula described at:
       * {@link https://math.stackexchange.com/questions/4132060/compute-number-of-regular-polgy-sides-to-approximate-ellipse-to-defined-precision}
       * @param width   - `Ellipse` radius X
       * @param height  - `Ellipse` radius Y
       * @param epsilon - The maximum tolerable distance between an approximated line segment and the true
       *  radius. A larger epsilon results in fewer points for a given radius. (default: `1`)
       * @returns The number of points for the approximated polygon
       */
      static approximateVertexDensity(width: number, height: number, epsilon?: number): number;
    }
  }
}
