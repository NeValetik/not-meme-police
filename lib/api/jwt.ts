import "server-only";
import { jwtVerify, SignJWT, type JWTPayload } from "jose";

export type Permission = "READ" | "WRITE" | "DELETE";
export type Role = "ADMIN" | "WRITER" | "VISITOR";

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  ADMIN: ["READ", "WRITE", "DELETE"],
  WRITER: ["READ", "WRITE"],
  VISITOR: ["READ"],
};

export interface AliasJwtPayload extends JWTPayload {
  sub: string;
  role: Role;
  permissions: Permission[];
}

export const TOKEN_TTL_SECONDS = 60;

const getSecret = () => {
  const raw =
    process.env.JWT_SECRET ?? "dev-only-insecure-secret-change-me-please";
  return new TextEncoder().encode(raw);
};

export const issueToken = async (input: {
  subject?: string;
  role?: Role;
  permissions?: Permission[];
  ttlSeconds?: number;
}): Promise<{ token: string; expiresIn: number; expiresAt: number }> => {
  const role: Role = input.role ?? "VISITOR";
  const permissions =
    input.permissions && input.permissions.length > 0
      ? input.permissions
      : ROLE_PERMISSIONS[role];
  const ttl = input.ttlSeconds ?? TOKEN_TTL_SECONDS;
  const subject = input.subject ?? `anon-${Math.random().toString(36).slice(2, 10)}`;

  const token = await new SignJWT({ role, permissions })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(subject)
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`)
    .sign(getSecret());

  return {
    token,
    expiresIn: ttl,
    expiresAt: Math.floor(Date.now() / 1000) + ttl,
  };
};

export const verifyToken = async (token: string): Promise<AliasJwtPayload> => {
  const { payload } = await jwtVerify(token, getSecret(), {
    algorithms: ["HS256"],
  });
  if (typeof payload.sub !== "string" || typeof payload.role !== "string") {
    throw new Error("Malformed token payload");
  }
  return payload as AliasJwtPayload;
};
