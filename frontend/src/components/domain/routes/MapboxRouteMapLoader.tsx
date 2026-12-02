"use client";

import dynamic from "next/dynamic";
import type { RoutePointPayload } from "@/lib/types";

export interface MapboxRouteMapLoaderProps {
  points: RoutePointPayload[];
  label: string;
  routeGeometry?: [number, number][] | null;
  selectedPoint?: RoutePointPayload | null;
  onPointSelect?: (point: RoutePointPayload) => void;
}

const MapboxRouteMap = dynamic(() => import("./MapboxRouteMap"), {
  loading: () => <div className="h-[22rem] rounded-card border border-border-subtle bg-surface-canvas" role="status" />,
  ssr: false,
});

export function MapboxRouteMapLoader(props: MapboxRouteMapLoaderProps) {
  return <MapboxRouteMap {...props} />;
}
