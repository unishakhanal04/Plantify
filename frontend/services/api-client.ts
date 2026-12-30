type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
};

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public errors?: Record<string, string>
  ) {
    super(message);
  }
}

export const apiFetch = async <T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> => {
  const { token, ...options } = init;
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(typeof options.body === "string" ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  // When the backend is down, the Next.js proxy answers with plain text.
  const result: ApiResponse<T> | null = await response.json().catch(() => null);
  if (!result) {
    throw new ApiError("We could not reach the shop. Please try again in a moment.", response.status);
  }
  if (!response.ok || !result.success) {
    throw new ApiError(result.message || "That request did not work.", response.status, result.errors);
  }
  return result.data as T;
};
