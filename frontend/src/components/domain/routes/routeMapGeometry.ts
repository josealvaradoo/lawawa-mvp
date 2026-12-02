import type { RoutePointPayload } from "@/lib/types";

export interface MapViewport {
  minLatitude: number;
  maxLatitude: number;
  minLongitude: number;
  maxLongitude: number;
}

export interface CanvasPoint {
  x: number;
  y: number;
}

export const ROUTE_MAP_VIEWPORT: MapViewport = {
  minLatitude: 10,
  maxLatitude: 10.7,
  minLongitude: -69.4,
  maxLongitude: -66.9,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundToThree(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function pointFromViewport(ratioX: number, ratioY: number): RoutePointPayload {
  const horizontal = clamp(ratioX, 0, 1);
  const vertical = clamp(ratioY, 0, 1);
  const latitude =
    ROUTE_MAP_VIEWPORT.maxLatitude -
    vertical * (ROUTE_MAP_VIEWPORT.maxLatitude - ROUTE_MAP_VIEWPORT.minLatitude);
  const longitude =
    ROUTE_MAP_VIEWPORT.minLongitude +
    horizontal * (ROUTE_MAP_VIEWPORT.maxLongitude - ROUTE_MAP_VIEWPORT.minLongitude);

  return { x: roundToThree(latitude), y: roundToThree(longitude) };
}

export function viewportPosition(point: RoutePointPayload, width: number, height: number): CanvasPoint {
  const latitudeSpan = ROUTE_MAP_VIEWPORT.maxLatitude - ROUTE_MAP_VIEWPORT.minLatitude;
  const longitudeSpan = ROUTE_MAP_VIEWPORT.maxLongitude - ROUTE_MAP_VIEWPORT.minLongitude;
  return {
    x: clamp((point.y - ROUTE_MAP_VIEWPORT.minLongitude) / longitudeSpan, 0, 1) * width,
    y: (1 - clamp((point.x - ROUTE_MAP_VIEWPORT.minLatitude) / latitudeSpan, 0, 1)) * height,
  };
}

export function toSvgPathPoints(
  points: RoutePointPayload[],
  width: number,
  height: number,
  padding = 32,
): CanvasPoint[] {
  if (points.length === 0) return [];
  if (points.length === 1) return [{ x: width / 2, y: height / 2 }];

  const latitudes = points.map((point) => point.x);
  const longitudes = points.map((point) => point.y);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const latitudeSpan = maxLatitude - minLatitude;
  const longitudeSpan = maxLongitude - minLongitude;

  return points.map((point) => {
    const vertical = latitudeSpan === 0 ? 0.5 : (point.x - minLatitude) / latitudeSpan;
    const horizontal = longitudeSpan === 0 ? 0.5 : (point.y - minLongitude) / longitudeSpan;
    return {
      x: padding + horizontal * (width - padding * 2),
      y: height - padding - vertical * (height - padding * 2),
    };
  });
}
