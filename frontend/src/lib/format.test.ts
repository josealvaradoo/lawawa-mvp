import { describe, expect, it } from "vitest";
import { formatRouteDistance, formatRouteDuration } from "./format";

describe("route summary formatting", () => {
  it("formats distance in Spanish with meters below one kilometre", () => {
    expect(formatRouteDistance(450)).toBe("450 m");
    expect(formatRouteDistance(5294)).toBe("5,3 km");
  });

  it("formats duration in Spanish minutes and hours", () => {
    expect(formatRouteDuration(977)).toBe("16 min");
    expect(formatRouteDuration(3661)).toBe("1 h 1 min");
  });
});
