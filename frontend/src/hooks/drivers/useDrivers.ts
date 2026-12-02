"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DriverService } from "@/lib/driver/driver.service";
import type { DriverPayload, DriverView } from "@/lib/driver/driver.type";
import { queryKeys } from "@/lib/query-keys";

const service = new DriverService();

export const useAllDrivers = () => useQuery({ queryKey: queryKeys.drivers.all, queryFn: () => service.list() });

export const useDriver = (id: string) => useQuery({
  queryKey: queryKeys.drivers.detail(id),
  queryFn: () => service.getById(id),
  enabled: Boolean(id),
});

export const useCreateDriver = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: DriverPayload) => service.create(payload),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.drivers.all }),
  });
};

export const useUpdateDriver = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<DriverPayload> }) => service.update(id, payload),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: queryKeys.drivers.all });
      client.invalidateQueries({ queryKey: queryKeys.drivers.detail(variables.id) });
    },
  });
};

export const useDeleteDriver = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => service.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.drivers.all }),
  });
};

export type { DriverView };
