import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api";
import type { Sponsor, QueryParams } from "../types";

export function useSponsors(params?: QueryParams) {
  return useQuery({
    queryKey: ["sponsors", params],
    queryFn: ({ signal }) => api.getSponsors(params, { signal }),
  });
}

export function useSponsor(id: string) {
  return useQuery({
    queryKey: ["sponsors", id],
    queryFn: ({ signal }) => api.getSponsor(id, { signal }),
    enabled: !!id,
  });
}

export function useCreateSponsor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Sponsor, "id">) => api.createSponsor(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
    },
  });
}

export function useUpdateSponsor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Sponsor> }) => api.updateSponsor(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
      queryClient.invalidateQueries({ queryKey: ["sponsors", variables.id] });
    },
  });
}

export function useDeleteSponsor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteSponsor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
    },
  });
}
