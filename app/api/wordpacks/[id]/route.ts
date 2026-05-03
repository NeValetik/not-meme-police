import type { NextRequest } from "next/server";
import { authorize } from "@/lib/api/auth";
import {
  badRequest,
  noContent,
  notFound,
  ok,
  unprocessable,
} from "@/lib/api/responses";
import { wordPacksRepo } from "@/lib/api/store";
import { safeJson, validateUpdateWordPack } from "@/lib/api/validators";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, ctx: Ctx) {
  const auth = await authorize(request, "READ");
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const pack = wordPacksRepo.get(id);
  if (!pack) return notFound(`Word pack ${id} not found`);
  return ok(pack);
}

export async function PUT(request: NextRequest, ctx: Ctx) {
  const auth = await authorize(request, "WRITE");
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  if (!wordPacksRepo.get(id)) return notFound(`Word pack ${id} not found`);

  const body = await safeJson(request);
  if (!body) return badRequest("Body must be valid JSON");

  const result = validateUpdateWordPack(body);
  if (!result.ok)
    return unprocessable("Invalid word pack payload", result.errors);

  const updated = wordPacksRepo.update(id, result.value);
  if (!updated) return notFound(`Word pack ${id} not found`);
  return ok(updated);
}

export async function PATCH(request: NextRequest, ctx: Ctx) {
  return PUT(request, ctx);
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  const auth = await authorize(request, "DELETE");
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const removed = wordPacksRepo.remove(id);
  if (!removed) return notFound(`Word pack ${id} not found`);
  return noContent();
}
