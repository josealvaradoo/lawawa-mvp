import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP_CENTER,
  routeBounds,
  routePointFromLngLat,
  toLngLatSequence,
} from "./mapboxRouteGeometry";

describe("mapboxRouteGeometry", () => {
  it("converts domain {x: latitude, y: longitude} into Mapbox [longitude, latitude]", () => {
    expect(toLngLatSequence([
      { x: 10.35, y: -68.15 },
      { x: 10.42, y: -68.05 },
    ])).toEqual([[-68.15, 10.35], [-68.05, 10.42]]);
  });

  it("rounds a clicked Mapbox lng/lat back to the three-decimal route contract", () => {
    expect(routePointFromLngLat(-68.123456, 10.456789)).toEqual({ x: 10.457, y: -68.123 });
  });

  it("returns ordered bounds for the route and a default center for an empty route", () => {
    expect(routeBounds([
      { x: 10.35, y: -68.15 },
      { x: 10.42, y: -68.05 },
    ])).toEqual([[-68.15, 10.35], [-68.05, 10.42]]);
    expect(routeBounds([{ x: 10.35, y: -68.15 }])).toBeNull();
    expect(routeBounds([])).toBeNull();
    expect(DEFAULT_MAP_CENTER).toEqual([-68.15, 10.35]);
  });
});
