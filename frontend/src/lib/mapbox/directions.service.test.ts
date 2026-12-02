import { describe, expect, it, vi } from "vitest";
import type { RoutePointPayload } from "@/lib/types";
import { DirectionsService } from "./directions.service";

const points: RoutePointPayload[] = [
  { x: 10.4922, y: -66.8707 },
  { x: 10.4933, y: -66.8566 },
  { x: 10.499, y: -66.844 },
];

function response(body: unknown, ok = true) {
  return {
    ok,
    status: ok ? 200 : 422,
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as Response;
}

describe("DirectionsService", () => {
  it("requests road geometry for ordered {lng,lat} waypoints and normalizes the route", async () => {
    const fetcher = vi.fn().mockResolvedValue(response({
      code: "Ok",
      routes: [{
        distance: 5294,
        duration: 977,
        geometry: {
          type: "LineString",
          coordinates: [[-66.870892, 10.492204], [-66.843654, 10.499004]],
        },
      }],
    }));
    const service = new DirectionsService({ accessToken: "pk.test-token", fetcher });

    await expect(service.route(points)).resolves.toEqual({
      coordinates: [[-66.870892, 10.492204], [-66.843654, 10.499004]],
      distanceMeters: 5294,
      durationSeconds: 977,
    });
    expect(fetcher).toHaveBeenCalledWith(
      "https://api.mapbox.com/directions/v5/mapbox/driving/-66.8707,10.4922;-66.8566,10.4933;-66.844,10.499?geometries=geojson&overview=simplified&alternatives=false&access_token=pk.test-token",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("rejects a response without a routable geometry", async () => {
    const fetcher = vi.fn().mockResolvedValue(response({ code: "NoRoute", routes: [] }));
    const service = new DirectionsService({ accessToken: "pk.test-token", fetcher });

    await expect(service.route(points)).rejects.toThrow("No se pudo calcular la ruta por calles.");
  });
});
