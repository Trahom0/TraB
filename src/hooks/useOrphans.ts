import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { api } from "../services/api";
import type { Orphan, QueryParams } from "../types";

export function useOrphans(params?: QueryParams) {
  return useQuery({
    queryKey: ["orphans", params],
    queryFn: ({ signal }) => api.getOrphans(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useOrphan(id: string) {
  return useQuery({
    queryKey: ["orphans", id],
    queryFn: ({ signal }) => api.getOrphan(id, { signal }),
    enabled: !!id,
  });
}

export function useCreateOrphan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Orphan, "id">) => api.createOrphan(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orphans"] });
    },
  });
}

export function useUpdateOrphan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Orphan> }) => api.updateOrphan(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orphans"] });
      queryClient.invalidateQueries({ queryKey: ["orphans", variables.id] });
    },
  });
}

export function useDeleteOrphan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteOrphan(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orphans"] });
    },
  });
}
