import type { NextRequest } from "next/server";
import { authorize } from "@/lib/api/auth";
import {
  badRequest,
  noContent,
  notFound,
  ok,
  unprocessable,
} from "@/lib/api/responses";
import { teamsRepo } from "@/lib/api/store";
import { safeJson, validateUpdateTeam } from "@/lib/api/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, ctx: Ctx) {
  const auth = await authorize(request, "READ");
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const team = teamsRepo.get(id);
  if (!team) return notFound(`Team ${id} not found`);
  return ok(team);
}

export async function PUT(request: NextRequest, ctx: Ctx) {
  const auth = await authorize(request, "WRITE");
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  if (!teamsRepo.get(id)) return notFound(`Team ${id} not found`);

  const body = await safeJson(request);
  if (!body) return badRequest("Body must be valid JSON");

  const result = validateUpdateTeam(body);
  if (!result.ok) return unprocessable("Invalid team payload", result.errors);

  const updated = teamsRepo.update(id, result.value);
  if (!updated) return notFound(`Team ${id} not found`);
  return ok(updated);
}

export async function PATCH(request: NextRequest, ctx: Ctx) {
  return PUT(request, ctx);
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  const auth = await authorize(request, "DELETE");
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const removed = teamsRepo.remove(id);
  if (!removed) return notFound(`Team ${id} not found`);
  return noContent();
}
