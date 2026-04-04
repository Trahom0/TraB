import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "../services/api";

export function usePaymentMethods() {
  return useQuery({
    queryKey: ["payment-methods"],
    queryFn: ({ signal }) => api.getPaymentMethods({ signal }),
    placeholderData: keepPreviousData,
  });
}
