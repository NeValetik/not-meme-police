import type { NextRequest } from "next/server";
import {
  ROLE_PERMISSIONS,
  issueToken,
  type Permission,
  type Role,
} from "@/lib/api/jwt";
import { badRequest, ok } from "@/lib/api/responses";

const VALID_ROLES: Role[] = ["ADMIN", "WRITER", "VISITOR"];
const VALID_PERMISSIONS: Permission[] = ["READ", "WRITE", "DELETE"];

const isRole = (value: unknown): value is Role =>
  typeof value === "string" && (VALID_ROLES as string[]).includes(value);

const parsePermissions = (value: unknown): Permission[] | null => {
  if (value == null) return null;
  const list = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",").map((part) => part.trim())
      : null;
  if (!list) return null;
  const cleaned = list
    .map((p) => (typeof p === "string" ? p.toUpperCase() : ""))
    .filter(Boolean);
  if (cleaned.length === 0) return null;
  const invalid = cleaned.filter(
    (p) => !(VALID_PERMISSIONS as string[]).includes(p)
  );
  if (invalid.length > 0) return null;
  return cleaned as Permission[];
};

interface IssueArgs {
  role?: Role;
  permissions?: Permission[];
  subject?: string;
}

const buildToken = async ({ role, permissions, subject }: IssueArgs) => {
  const issued = await issueToken({ role, permissions, subject });
  return ok({
    token: issued.token,
    tokenType: "Bearer",
    role: role ?? "VISITOR",
    permissions: permissions ?? ROLE_PERMISSIONS[role ?? "VISITOR"],
    expiresIn: issued.expiresIn,
    expiresAt: issued.expiresAt,
  });
};

export async function POST(request: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    const text = await request.text();
    if (text) body = JSON.parse(text);
  } catch {
    return badRequest("Body must be valid JSON");
  }

  const roleInput = body.role;
  const permsInput = body.permissions;
  const subject = typeof body.subject === "string" ? body.subject : undefined;

  if (roleInput != null && !isRole(roleInput)) {
    return badRequest(
      `role must be one of ${VALID_ROLES.join(", ")}`
    );
  }
  let permissions: Permission[] | undefined;
  if (permsInput != null) {
    const parsed = parsePermissions(permsInput);
    if (!parsed) {
      return badRequest(
        `permissions must be a non-empty array of ${VALID_PERMISSIONS.join(", ")}`
      );
    }
    permissions = parsed;
  }

  return buildToken({
    role: isRole(roleInput) ? roleInput : undefined,
    permissions,
    subject,
  });
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const roleParam = params.get("role");
  const permsParam = params.get("permissions");
  const subject = params.get("subject") ?? undefined;

  if (roleParam && !isRole(roleParam)) {
    return badRequest(`role must be one of ${VALID_ROLES.join(", ")}`);
  }
  let permissions: Permission[] | undefined;
  if (permsParam) {
    const parsed = parsePermissions(permsParam);
    if (!parsed) {
      return badRequest(
        `permissions must be a comma-separated list of ${VALID_PERMISSIONS.join(", ")}`
      );
    }
    permissions = parsed;
  }

  return buildToken({
    role: isRole(roleParam) ? roleParam : undefined,
    permissions,
    subject,
  });
}
