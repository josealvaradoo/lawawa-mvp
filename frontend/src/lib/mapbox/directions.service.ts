import { HttpRequest, type HttpRequestOptions } from "@/lib/http";
import type { RoutePointPayload } from "@/lib/types";

export interface RouteDirectionsResult {
  coordinates: [number, number][];
  distanceMeters: number;
  durationSeconds: number;
}

export interface DirectionsServiceOptions extends HttpRequestOptions {
  accessToken?: string;
}

interface DirectionsResponse {
  code: string;
  routes?: {
    distance: number;
    duration: number;
    geometry: {
      type: string;
      coordinates: [number, number][];
    };
  }[];
}

export class DirectionsService {
  private readonly http: HttpRequest;
  private readonly accessToken: string;

  constructor(options: DirectionsServiceOptions = {}) {
    this.http = new HttpRequest({
      baseUrl: options.baseUrl ?? "https://api.mapbox.com/directions/v5/mapbox/driving",
      fetcher: options.fetcher,
    });
    this.accessToken = options.accessToken ?? process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN ?? "";
  }

  async route(points: RoutePointPayload[]): Promise<RouteDirectionsResult> {
    const coordinates = points.map((point) => `${point.y},${point.x}`).join(";");
    const response = await this.http.request<DirectionsResponse>("GET", coordinates, {
      params: {
        geometries: "geojson",
        overview: "simplified",
        alternatives: false,
        access_token: this.accessToken,
      },
    });
    const route = response.routes?.[0];

    if (!route || route.geometry.type !== "LineString" || route.geometry.coordinates.length === 0) {
      throw new Error("No se pudo calcular la ruta por calles.");
    }

    return {
      coordinates: route.geometry.coordinates,
      distanceMeters: route.distance,
      durationSeconds: route.duration,
    };
  }
}
