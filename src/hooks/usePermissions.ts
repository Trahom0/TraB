import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";

export function usePermissions(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["permissions"],
    queryFn: ({ signal }) => api.getPermissions({ signal }),
    ...options,
  });
}
