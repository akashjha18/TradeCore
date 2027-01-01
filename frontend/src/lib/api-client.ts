import type { ZodType } from "zod";
import { SystemStatusSchema, SystemVersionSchema } from "@/types/system";

const DEFAULT_API_BASE_URL = "http://localhost:8080";
const REQUEST_TIMEOUT_MS = 5000;

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  const raw = configured && configured.length > 0 ? configured : DEFAULT_API_BASE_URL;
  return raw.replace(/\/+$/, "");
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function fetchJson<T>(path: string, schema: ZodType<T>, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  if (signal) {
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}${path}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError(`Request to ${path} failed with HTTP ${response.status}`, response.status);
    }

    const payload: unknown = await response.json();
    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      throw new ApiError(`Unexpected response contract from ${path}`, 502);
    }
    return parsed.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("Backend request timed out", 504);
    }
    throw new ApiError("Unable to reach TradeCore API", 0);
  } finally {
    clearTimeout(timeoutId);
  }
}

export const systemApi = {
  getStatus: (signal?: AbortSignal) => fetchJson("/api/v1/system/status", SystemStatusSchema, signal),
  getVersion: (signal?: AbortSignal) => fetchJson("/api/v1/system/version", SystemVersionSchema, signal),
};
