import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { api } from "../services/api";
import type { AdminUser, QueryParams } from "../types";

export function useUsers(params?: QueryParams, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: ({ signal }) => api.getUsers(params, { signal }),
    placeholderData: keepPreviousData,
    ...options,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string; email: string; password: string; roleId?: string; status?: "Active" | "Inactive" }) =>
      api.createUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminUser> & { password?: string } }) =>
      api.updateUser(id, data as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => api.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useSendResetLink() {
  return useMutation({
    mutationFn: (id: string) => api.sendUserResetLink(id),
  });
}

export function useResetUserPassword() {
  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      api.resetUserPassword(id, { password }),
  });
}
