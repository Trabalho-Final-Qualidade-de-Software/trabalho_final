import type { FieldErrors } from "../types/api";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: FieldErrors = {},
  ) {
    super(message);
    this.name = "ApiError";
  }

  fieldMessage(field: string): string | undefined {
    return this.details[field]?.[0];
  }
}

const SESSION_CODES = new Set(["UNAUTHENTICATED", "INVALID_TOKEN"]);

type Method = "GET" | "POST" | "PATCH" | "DELETE";

export class HttpClient {
  private sessionExpiredListener: (() => void) | null = null;

  constructor(
    private readonly baseUrl = "/api",
    private readonly fetchImpl: typeof fetch = (...args) => fetch(...args),
  ) {}

  onSessionExpired(listener: (() => void) | null): void {
    this.sessionExpiredListener = listener;
  }

  get<T>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>("POST", path, body);
  }

  patch<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>("PATCH", path, body);
  }

  delete(path: string): Promise<void> {
    return this.request<void>("DELETE", path);
  }

  private async request<T>(method: Method, path: string, body?: unknown): Promise<T> {
    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method,
        credentials: "same-origin",
        headers: body === undefined ? { Accept: "application/json" } : { "Content-Type": "application/json" },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    } catch {
      throw new ApiError(0, "NETWORK_ERROR", "Não foi possível conectar ao servidor. Tente novamente.");
    }

    if (response.status === 204) return undefined as T;

    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const error = (data as { error?: { code?: string; message?: string; details?: FieldErrors } } | null)
        ?.error;
      const apiError = new ApiError(
        response.status,
        error?.code ?? "UNKNOWN_ERROR",
        error?.message ?? "Algo deu errado. Tente novamente.",
        error?.details ?? {},
      );
      if (response.status === 401 && SESSION_CODES.has(apiError.code) && path !== "/auth/me") {
        this.sessionExpiredListener?.();
      }
      throw apiError;
    }
    return data as T;
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Algo deu errado. Tente novamente.";
}
