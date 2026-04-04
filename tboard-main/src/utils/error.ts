export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function handleApiError(error: any): never {
  if (error instanceof ApiError) {
    throw error;
  }

  if (error?.status) {
    throw new ApiError(error.message || "API Error", error.status, error.code, error.details);
  }

  if (error?.response) {
    const status = error.response.status;
    const data = error.response.data;
    throw new ApiError(data?.message || error.message || "An error occurred", status, data?.code, data?.details);
  }

  throw new ApiError(error?.message || "Network error occurred");
}
