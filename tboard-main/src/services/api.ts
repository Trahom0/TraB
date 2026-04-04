import type {
  ApiResponse,
  PaginatedResponse,
  Guardian,
  Orphan,
  Sponsor,
  Sponsorship,
  Transaction,
  AuditLog,
  User,
  QueryParams,
} from "../types";
import { authService } from "./auth";
import { ApiError } from "../utils/error";
import { PerformanceMonitor } from "../utils/perf";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

const buildQueryString = (params?: QueryParams) => {
  if (!params) return "";
  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => [key, String(value)] as [string, string]);
  if (entries.length === 0) return "";
  return `?${new URLSearchParams(entries).toString()}`;
};

class ApiService {
  private isRefreshing = false;
  private failedQueue: Array<{ resolve: (value?: unknown) => void; reject: (reason?: any) => void }> = [];

  private processQueue(error: Error | null, token: string | null = null) {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });
    this.failedQueue = [];
  }

  private async handleApiResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type") || "";
    let parsed: any = null;

    if (contentType.includes("application/json")) {
      parsed = await response.json().catch(() => null);
    } else {
      parsed = await response.text().catch(() => null);
    }

    const apiResponse = parsed as ApiResponse<T> | null;

    if (!response.ok) {
      const message = apiResponse && "error" in apiResponse ? apiResponse.error?.message : (parsed as any)?.message;
      const code = apiResponse && "error" in apiResponse ? apiResponse.error?.code : undefined;
      const details = apiResponse && "error" in apiResponse ? apiResponse.error?.details : undefined;
      throw new ApiError(message || `API Error: ${response.statusText}`, response.status, code, details);
    }

    if (apiResponse && (apiResponse as any).success === false) {
      const err = (apiResponse as any).error || {};
      throw new ApiError(err.message || "Request failed", response.status, err.code, err.details);
    }

    if (apiResponse && (apiResponse as any).success === true && "data" in apiResponse) {
      return (apiResponse as any).data as T;
    }

    if (parsed !== null && parsed !== undefined) {
      return parsed as T;
    }

    return {} as T;
  }

  private async request<T>(endpoint: string, options?: RequestInit & { signal?: AbortSignal }): Promise<T> {
    const measureLabel = `api-${options?.method || "GET"}-${endpoint}`;
    PerformanceMonitor.startMeasure(measureLabel);

    try {
      const token = authService.getToken();
      const isDev = import.meta.env.DEV;
      const isAuthEnabled = import.meta.env.VITE_AUTH_ENABLED !== "false";

      const isFormData = options?.body instanceof FormData;
      const makeRequest = async (authToken: string | null) =>
        fetch(`${API_BASE_URL}${endpoint}`, {
          headers: {
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
            ...(authToken && { Authorization: `Bearer ${authToken}` }),
            ...options?.headers,
          },
          signal: options?.signal,
          ...options,
        });

      let response = await makeRequest(token);

      if (response.status === 401) {
        if (!isAuthEnabled) {
          throw new ApiError("Unauthorized", 401);
        }
        if (!this.isRefreshing) {
          this.isRefreshing = true;
          try {
            const newToken = await authService.refreshToken();
            this.isRefreshing = false;
            this.processQueue(null, newToken);
            response = await makeRequest(newToken);
          } catch (err) {
            this.isRefreshing = false;
            this.processQueue(err as Error, null);
            authService.clearAuth();
            window.location.href = "/login";
            throw new ApiError("Session expired", 401);
          }
        } else {
          return new Promise<T>((resolve, reject) => {
            this.failedQueue.push({ resolve, reject });
          })
            .then((newToken) => makeRequest(newToken as string))
            .then((retryResponse) => this.handleApiResponse<T>(retryResponse));
        }
      }

      const data = await this.handleApiResponse<T>(response);

      if (isDev) {
        console.log(`✅ API Response: ${endpoint}`);
      }

      return data;
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error(`❌ API Error: ${endpoint}`, error);
      }

      if (error instanceof ApiError) throw error;
      if (error?.status) {
        throw new ApiError(error.message || "API Error", error.status, error.code, error.details);
      }

      throw new ApiError(error?.message || "Network error occurred");
    } finally {
      PerformanceMonitor.endMeasure(measureLabel);
    }
  }

  async get<T>(endpoint: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<T>(endpoint, { method: "GET", ...options });
  }

  async post<T>(endpoint: string, body?: unknown, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<T>(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }

  async put<T>(endpoint: string, body?: unknown, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }

  async delete<T>(endpoint: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<T>(endpoint, { method: "DELETE", ...options });
  }

  async getProfile(options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<User>("/profile", { method: "GET", ...options });
  }

  async updateProfile(
    data: {
      name: string;
      email: string;
      current_password?: string;
      password?: string;
      password_confirmation?: string;
    },
    options?: RequestInit & { signal?: AbortSignal }
  ) {
    return this.request<User>("/profile", {
      method: "PUT",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async updateProfilePhoto(file: File, options?: RequestInit & { signal?: AbortSignal }) {
    const form = new FormData();
    form.append("photo", file);
    return this.request<User>("/profile/photo", {
      method: "POST",
      body: form,
      ...options,
    });
  }

  async getGuardians(params?: QueryParams, options?: RequestInit & { signal?: AbortSignal }) {
    const query = buildQueryString(params);
    return this.request<PaginatedResponse<Guardian>>(`/guardians${query}`, options);
  }

  async getGuardian(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Guardian>(`/guardians/${id}`, options);
  }

  async createGuardian(data: Omit<Guardian, "id">, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Guardian>("/guardians", {
      method: "POST",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async updateGuardian(id: string, data: Partial<Guardian>, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Guardian>(`/guardians/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async deleteGuardian(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<void>(`/guardians/${id}`, {
      method: "DELETE",
      ...options,
    });
  }

  async getOrphans(params?: QueryParams, options?: RequestInit & { signal?: AbortSignal }) {
    const query = buildQueryString(params);
    return this.request<PaginatedResponse<Orphan>>(`/orphans${query}`, options);
  }

  async getOrphan(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Orphan>(`/orphans/${id}`, options);
  }

  async createOrphan(data: Omit<Orphan, "id">, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Orphan>("/orphans", {
      method: "POST",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async updateOrphan(id: string, data: Partial<Orphan>, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Orphan>(`/orphans/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async deleteOrphan(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<void>(`/orphans/${id}`, {
      method: "DELETE",
      ...options,
    });
  }

  async getSponsors(params?: QueryParams, options?: RequestInit & { signal?: AbortSignal }) {
    const query = buildQueryString(params);
    return this.request<PaginatedResponse<Sponsor>>(`/sponsors${query}`, options);
  }

  async getSponsor(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Sponsor>(`/sponsors/${id}`, options);
  }

  async createSponsor(data: Omit<Sponsor, "id">, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Sponsor>("/sponsors", {
      method: "POST",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async updateSponsor(id: string, data: Partial<Sponsor>, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Sponsor>(`/sponsors/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async deleteSponsor(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<void>(`/sponsors/${id}`, {
      method: "DELETE",
      ...options,
    });
  }

  async getSponsorships(params?: QueryParams, options?: RequestInit & { signal?: AbortSignal }) {
    const query = buildQueryString(params);
    return this.request<PaginatedResponse<Sponsorship>>(`/sponsorships${query}`, options);
  }

  async getSponsorship(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Sponsorship>(`/sponsorships/${id}`, options);
  }

  async createSponsorship(data: Omit<Sponsorship, "id">, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Sponsorship>("/sponsorships", {
      method: "POST",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async updateSponsorship(id: string, data: Partial<Sponsorship>, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Sponsorship>(`/sponsorships/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async deleteSponsorship(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<void>(`/sponsorships/${id}`, {
      method: "DELETE",
      ...options,
    });
  }

  async getTransactions(params?: QueryParams, options?: RequestInit & { signal?: AbortSignal }) {
    const query = buildQueryString(params);
    return this.request<PaginatedResponse<Transaction>>(`/transactions${query}`, options);
  }

  async getTransaction(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Transaction>(`/transactions/${id}`, options);
  }

  async createTransaction(data: Omit<Transaction, "id">, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Transaction>("/transactions", {
      method: "POST",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async updateTransaction(id: string, data: Partial<Transaction>, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<Transaction>(`/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      ...options,
    });
  }

  async deleteTransaction(id: string, options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<void>(`/transactions/${id}`, {
      method: "DELETE",
      ...options,
    });
  }

  async getDashboardStats(options?: RequestInit & { signal?: AbortSignal }) {
    return this.request<any>("/dashboard/stats", options);
  }

  async getAuditLogs(params?: QueryParams, options?: RequestInit & { signal?: AbortSignal }) {
    const query = buildQueryString(params);
    return this.request<PaginatedResponse<AuditLog>>(`/audit-logs${query}`, options);
  }
}

export const api = new ApiService();
export { API_BASE_URL };
export type { ApiResponse, PaginatedResponse } from "../types";
