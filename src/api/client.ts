import { z } from "zod";

const BASE_URL = "https://www.themealdb.com/api/json/v1/1/";
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === "true";

export type ApiErrorKind = "network" | "http" | "parse";

export class ApiError extends Error {
  constructor(
    public kind: ApiErrorKind,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<S extends z.ZodTypeAny>(
  path: string,
  schema: S,
): Promise<z.infer<S>> {
  const raw = await fetchRaw(path);
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new ApiError(
      "parse",
      `Response shape mismatch for ${path}: ${result.error.message}`,
    );
  }
  return result.data;
}

async function fetchRaw(path: string): Promise<unknown> {
  if (USE_MOCKS) {
    const { mockFetch } = await import("./mocks");
    return mockFetch(path);
  }
  let res: Response;
  try {
    res = await fetch(BASE_URL + path);
  } catch {
    throw new ApiError("network", `Network error calling ${path}`);
  }
  if (!res.ok) {
    throw new ApiError("http", `HTTP ${res.status} for ${path}`);
  }
  return res.json();
}
