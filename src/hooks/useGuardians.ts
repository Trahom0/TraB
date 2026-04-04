import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { api } from "../services/api";
import type { Guardian, QueryParams } from "../types";

export function useGuardians(params?: QueryParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["guardians", params],
    queryFn: ({ signal }) => api.getGuardians(params, { signal }),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useGuardian(id: string) {
  return useQuery({
    queryKey: ["guardians", id],
    queryFn: ({ signal }) => api.getGuardian(id, { signal }),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useGuardianOrphans(id: string) {
  return useQuery({
    queryKey: ["guardians", id, "orphans"],
    queryFn: ({ signal }) => api.getGuardianOrphans(id, { signal }),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useCreateGuardian() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Omit<Guardian, "id">) => api.createGuardian(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guardians"] });
    },
  });
}

export function useUpdateGuardian() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Guardian> }) => api.updateGuardian(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guardians"] });
    },
  });
}

export function useDeleteGuardian() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.deleteGuardian(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guardians"] });
    },
  });
}
