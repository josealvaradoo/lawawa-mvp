"use client";

import { useQuery } from "@tanstack/react-query";
import { DirectionsService } from "@/lib/mapbox/directions.service";
import { queryKeys } from "@/lib/query-keys";
import type { RoutePointPayload } from "@/lib/types";

const service = new DirectionsService();

export const useRouteDirections = (points: RoutePointPayload[]) => useQuery({
  queryKey: queryKeys.routes.directions(points),
  queryFn: () => service.route(points),
  enabled: points.length >= 2 && Boolean(process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN),
  staleTime: 5 * 60 * 1000,
  retry: 1,
});
