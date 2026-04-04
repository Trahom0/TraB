import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { api } from "../services/api";
import type { Sponsorship, QueryParams, CreateSponsorshipPayload } from "../types";

export function useSponsorships(params?: QueryParams) {
  return useQuery({
    queryKey: ["sponsorships", params],
    queryFn: ({ signal }) => api.getSponsorships(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useSponsorship(id: string) {
  return useQuery({
    queryKey: ["sponsorships", id],
    queryFn: ({ signal }) => api.getSponsorship(id, { signal }),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useCreateSponsorship() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSponsorshipPayload) => api.createSponsorship(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sponsorships"] });
      queryClient.invalidateQueries({ queryKey: ["sponsors"] });
      queryClient.invalidateQueries({ queryKey: ["orphans"] });
    },
  });
}

export function useUpdateSponsorship() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Sponsorship> }) => api.updateSponsorship(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["sponsorships"] });
      queryClient.invalidateQueries({ queryKey: ["sponsorships", variables.id] });
    },
  });
}

export function useDeleteSponsorship() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteSponsorship(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sponsorships"] });
    },
  });
}
