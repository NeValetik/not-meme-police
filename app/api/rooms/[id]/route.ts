import type { NextRequest } from "next/server";
import { authorize } from "@/lib/api/auth";
import { noContent, notFound, ok } from "@/lib/api/responses";
import { roomsRepo } from "@/lib/api/store";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, ctx: Ctx) {
  const auth = await authorize(request, "READ");
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const room = roomsRepo.get(id);
  if (!room) return notFound(`Room ${id} not found`);
  return ok(room);
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  const auth = await authorize(request, "DELETE");
  if (!auth.ok) return auth.response;

  const { id } = await ctx.params;
  const removed = roomsRepo.remove(id);
  if (!removed) return notFound(`Room ${id} not found`);
  return noContent();
}
