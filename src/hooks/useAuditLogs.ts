import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "../services/api";
import type { AuditLog, QueryParams } from "../types";

export function useAuditLogs(params?: QueryParams) {
  return useQuery({
    queryKey: ["audit-logs", params],
    queryFn: ({ signal }) => api.getAuditLogs(params, { signal }),
    placeholderData: keepPreviousData,
  });
}
