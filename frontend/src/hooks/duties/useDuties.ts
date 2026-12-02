"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DutyService } from "@/lib/duty/duty.service";
import type { DutyPayload, DutyView } from "@/lib/duty/duty.type";
import { queryKeys } from "@/lib/query-keys";

const service = new DutyService();

export const useAllDuties = () => useQuery({ queryKey: queryKeys.duties.all, queryFn: () => service.list() });

export const useDuty = (id: string) => useQuery({
  queryKey: queryKeys.duties.detail(id),
  queryFn: () => service.getById(id),
  enabled: Boolean(id),
});

export const useCreateDuty = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: DutyPayload) => service.create(payload),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.duties.all }),
  });
};

export const useUpdateDuty = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<DutyPayload> }) => service.update(id, payload),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: queryKeys.duties.all });
      client.invalidateQueries({ queryKey: queryKeys.duties.detail(variables.id) });
    },
  });
};

export const useDeleteDuty = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => service.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.duties.all }),
  });
};

export type { DutyView };
