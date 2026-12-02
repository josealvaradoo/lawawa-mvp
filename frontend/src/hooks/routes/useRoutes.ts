"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { RouteService } from "@/lib/route/route.service";
import type { RoutePayload, RouteView } from "@/lib/route/route.type";

const service = new RouteService();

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
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.routes.all }),
  });
};

export const useUpdateRoute = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<RoutePayload> }) => service.update(id, payload),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: queryKeys.routes.all });
      client.invalidateQueries({ queryKey: queryKeys.routes.detail(variables.id) });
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
