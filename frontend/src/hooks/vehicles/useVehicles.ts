"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { VehicleService } from "@/lib/vehicle/vehicle.service";
import type { VehiclePayload, VehicleView } from "@/lib/vehicle/vehicle.type";

const service = new VehicleService();

export const useAllVehicles = () => useQuery({ queryKey: queryKeys.vehicles.all, queryFn: () => service.list() });

export const useVehicle = (id: string) => useQuery({
  queryKey: queryKeys.vehicles.detail(id),
  queryFn: () => service.getById(id),
  enabled: Boolean(id),
});

export const useCreateVehicle = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: VehiclePayload) => service.create(payload),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.vehicles.all }),
  });
};

export const useUpdateVehicle = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<VehiclePayload> }) => service.update(id, payload),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: queryKeys.vehicles.all });
      client.invalidateQueries({ queryKey: queryKeys.vehicles.detail(variables.id) });
    },
  });
};

export const useDeleteVehicle = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => service.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.vehicles.all }),
  });
};

export type { VehicleView };
