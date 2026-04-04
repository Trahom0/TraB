import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";

const extractOptions = (payload: any): string[] => {
  if (!payload) return [];
  if (Array.isArray(payload)) {
    return payload.map((item) => (typeof item === "string" ? item : String(item?.label ?? item?.value ?? ""))).filter(Boolean);
  }

  if (Array.isArray(payload.options)) {
    return extractOptions(payload.options);
  }

  if (Array.isArray(payload.filters)) {
    return extractOptions(payload.filters);
  }

  if (Array.isArray(payload.statuses)) {
    return extractOptions(payload.statuses);
  }

  return [];
};

export function useFilterOptions(resource: string) {
  return useQuery({
    queryKey: ["filters", resource],
    queryFn: ({ signal }) => api.get(`/filters/${resource}`, { signal }),
    select: extractOptions,
    retry: 0,
  });
}
