import type { RoutePointPayload } from "@/lib/types";
import { ROUTE_MAP_VIEWPORT } from "./routeMapGeometry";

export type LngLat = [number, number];
export type RouteBounds = [LngLat, LngLat];

export const ROUTE_LINE_SOURCE_ID = "route-line";
export const DEFAULT_MAP_CENTER: LngLat = [
  (ROUTE_MAP_VIEWPORT.minLongitude + ROUTE_MAP_VIEWPORT.maxLongitude) / 2,
  (ROUTE_MAP_VIEWPORT.minLatitude + ROUTE_MAP_VIEWPORT.maxLatitude) / 2,
];
export const DEFAULT_MAP_ZOOM = 8;

function roundToThree(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function toLngLat(point: RoutePointPayload): LngLat {
  return [point.y, point.x];
}

export function toLngLatSequence(points: RoutePointPayload[]): LngLat[] {
  return points.map(toLngLat);
}

export function routePointFromLngLat(longitude: number, latitude: number): RoutePointPayload {
  return { x: roundToThree(latitude), y: roundToThree(longitude) };
}

export function routeBounds(points: RoutePointPayload[]): RouteBounds | null {
  if (points.length < 2) return null;

  const coordinates = toLngLatSequence(points);
  const longitudes = coordinates.map(([longitude]) => longitude);
  const latitudes = coordinates.map(([, latitude]) => latitude);

  return [
    [Math.min(...longitudes), Math.min(...latitudes)],
    [Math.max(...longitudes), Math.max(...latitudes)],
  ];
}
