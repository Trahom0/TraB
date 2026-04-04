import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";

export function ApiHealthIndicator() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["api-health"],
    queryFn: ({ signal }) => api.get<{ status: string }>("/health", { signal }),
    retry: 0,
    staleTime: 60_000,
  });

  const status = isLoading ? "checking" : isError ? "down" : data?.status || "unknown";
  const color = status === "down" ? "bg-red-500" : status === "checking" ? "bg-yellow-400" : "bg-green-500";

  return (
    <div className="flex items-center gap-2 px-4 py-3 bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-2xl shadow-[var(--shadow-card)]">
      <span className={`w-2.5 h-2.5 rounded-full ${color}`}></span>
      <span className="text-sm text-[var(--color-text-secondary)]">API Status: {status}</span>
    </div>
  );
}

export default ApiHealthIndicator;
