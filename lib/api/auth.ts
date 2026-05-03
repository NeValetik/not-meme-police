import "server-only";
import type { NextRequest } from "next/server";
import { verifyToken, type AliasJwtPayload, type Permission } from "./jwt";
import { forbidden, unauthorized } from "./responses";

export type AuthResult =
  | { ok: true; payload: AliasJwtPayload }
  | { ok: false; response: Response };

const extractBearer = (request: NextRequest | Request): string | null => {
  const header = request.headers.get("authorization");
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token.trim();
};

export const authenticate = async (
  request: NextRequest | Request
): Promise<AuthResult> => {
  const token = extractBearer(request);
  if (!token) {
    return { ok: false, response: unauthorized("Bearer token required") };
  }
  try {
    const payload = await verifyToken(token);
    return { ok: true, payload };
  } catch (err) {
    const message =
      err instanceof Error && /exp/i.test(err.message)
        ? "Token expired"
        : "Invalid token";
    return { ok: false, response: unauthorized(message) };
  }
};

export const authorize = async (
  request: NextRequest | Request,
  required: Permission | Permission[]
): Promise<AuthResult> => {
  const auth = await authenticate(request);
  if (!auth.ok) return auth;

  const needed = Array.isArray(required) ? required : [required];
  const granted = new Set(auth.payload.permissions ?? []);
  const missing = needed.filter((perm) => !granted.has(perm));

  if (missing.length > 0) {
    return {
      ok: false,
      response: forbidden(
        `Missing required permissions: ${missing.join(", ")}`
      ),
    };
  }
  return auth;
};
