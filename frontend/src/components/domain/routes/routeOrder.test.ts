import { describe, expect, it } from "vitest";
import { remapIndexedValues, reorderRoutePoints } from "./routeOrder";

const points = [
  { x: 1, y: 10 },
  { x: 2, y: 20 },
  { x: 3, y: 30 },
];

describe("reorderRoutePoints", () => {
  it("moves a stop forward and backward without mutating the source", () => {
    expect(reorderRoutePoints(points, 0, 2)).toEqual([points[1], points[2], points[0]]);
    expect(reorderRoutePoints(points, 2, 0)).toEqual([points[2], points[0], points[1]]);
    expect(points.map((point) => point.x)).toEqual([1, 2, 3]);
  });

  it("returns a copy when the indices are invalid or unchanged", () => {
    expect(reorderRoutePoints(points, -1, 2)).toEqual(points);
    expect(reorderRoutePoints(points, 0, 9)).toEqual(points);
    expect(reorderRoutePoints(points, 1, 1)).toEqual(points);
    expect(reorderRoutePoints(points, 1, 1)).not.toBe(points);
  });
});

describe("remapIndexedValues", () => {
  it("moves the dragged index and shifts the affected range forward", () => {
    const values = { "0-x": "cero", "1-y": "uno", "2-x": "dos", name: "Ruta" };

    expect(remapIndexedValues(values, 0, 2)).toEqual({
      "2-x": "cero",
      "0-y": "uno",
      "1-x": "dos",
      name: "Ruta",
    });
  });

  it("moves the dragged index and shifts the affected range backward", () => {
    const values = { "0-x": "cero", "1-y": "uno", "2-x": "dos" };

    expect(remapIndexedValues(values, 2, 0)).toEqual({
      "1-x": "cero",
      "2-y": "uno",
      "0-x": "dos",
    });
  });

  it("ignores malformed keys and invalid moves", () => {
    expect(remapIndexedValues({ "foo-x": "sin índice", "0-x": "cero" }, 0, 1)).toEqual({
      "foo-x": "sin índice",
      "1-x": "cero",
    });
    expect(remapIndexedValues({ "0-x": "cero" }, -1, 1)).toEqual({ "0-x": "cero" });
  });
});
