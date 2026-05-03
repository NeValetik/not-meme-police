import "server-only";

export interface ApiErrorBody {
  error: string;
  message: string;
  status: number;
  details?: unknown;
}

export const json = <T>(body: T, init?: ResponseInit) =>
  Response.json(body, init);

export const ok = <T>(body: T) => json(body, { status: 200 });

export const created = <T>(body: T, location?: string) =>
  json(body, {
    status: 201,
    headers: location ? { Location: location } : undefined,
  });

export const noContent = () => new Response(null, { status: 204 });

export const error = (
  status: number,
  code: string,
  message: string,
  details?: unknown
) => json<ApiErrorBody>({ error: code, message, status, details }, { status });

export const badRequest = (message: string, details?: unknown) =>
  error(400, "bad_request", message, details);

export const unauthorized = (message = "Missing or invalid token") =>
  error(401, "unauthorized", message);

export const forbidden = (message = "Permission denied") =>
  error(403, "forbidden", message);

export const notFound = (message = "Resource not found") =>
  error(404, "not_found", message);

export const conflict = (message: string) => error(409, "conflict", message);

export const unprocessable = (message: string, details?: unknown) =>
  error(422, "unprocessable_entity", message, details);

export interface PageMeta {
  total: number;
  limit: number;
  offset: number;
  count: number;
}

export interface PageEnvelope<T> {
  data: T[];
  meta: PageMeta;
}

export const paginate = <T>(
  rows: T[],
  options: { limit?: number | null; offset?: number | null }
): PageEnvelope<T> => {
  const limit = clampLimit(options.limit);
  const offset = clampOffset(options.offset);
  const data = rows.slice(offset, offset + limit);
  return {
    data,
    meta: { total: rows.length, limit, offset, count: data.length },
  };
};

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

const clampLimit = (input: number | null | undefined) => {
  if (input == null || Number.isNaN(input)) return DEFAULT_LIMIT;
  if (input < 1) return 1;
  if (input > MAX_LIMIT) return MAX_LIMIT;
  return Math.floor(input);
};

const clampOffset = (input: number | null | undefined) => {
  if (input == null || Number.isNaN(input) || input < 0) return 0;
  return Math.floor(input);
};

export const parsePagination = (searchParams: URLSearchParams) => {
  const limitRaw = searchParams.get("limit");
  const offsetRaw = searchParams.get("offset");
  return {
    limit: limitRaw == null ? null : Number(limitRaw),
    offset: offsetRaw == null ? null : Number(offsetRaw),
  };
};
