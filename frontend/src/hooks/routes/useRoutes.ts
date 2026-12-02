"use client";

import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { DirectionsService } from "@/lib/mapbox/directions.service";
import { queryKeys } from "@/lib/query-keys";
import { RouteService } from "@/lib/route/route.service";
import type { RoutePayload, RouteView } from "@/lib/route/route.type";
import type { RoutePointPayload } from "@/lib/types";

const service = new RouteService();
const directionsService = new DirectionsService();
const DIRECTIONS_STALE_TIME = 5 * 60 * 1000;

function primeDirections(client: QueryClient, points: RoutePointPayload[] | undefined): void {
  if (!points || points.length < 2 || !process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN) return;

  void client.prefetchQuery({
    queryKey: queryKeys.routes.directions(points),
    queryFn: () => directionsService.route(points),
    staleTime: DIRECTIONS_STALE_TIME,
  }).catch(() => undefined);
}

export const useAllRoutes = () => useQuery({ queryKey: queryKeys.routes.all, queryFn: () => service.list() });

export const useRoute = (id: string) => useQuery({
  queryKey: queryKeys.routes.detail(id),
  queryFn: () => service.getById(id),
  enabled: Boolean(id),
});

export const useCreateRoute = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: RoutePayload) => service.create(payload),
    onSuccess: (data) => {
      client.invalidateQueries({ queryKey: queryKeys.routes.all });
      primeDirections(client, data.points);
    },
  });
};

export const useUpdateRoute = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<RoutePayload> }) => service.update(id, payload),
    onSuccess: (data, variables) => {
      client.invalidateQueries({ queryKey: queryKeys.routes.all });
      client.invalidateQueries({ queryKey: queryKeys.routes.detail(variables.id) });
      primeDirections(client, variables.payload.points ?? data.points);
    },
  });
};

export const useDeleteRoute = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => service.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.routes.all }),
  });
};

export type { RouteView };
