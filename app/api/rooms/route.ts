import type { NextRequest } from "next/server";
import { authorize } from "@/lib/api/auth";
import {
  badRequest,
  ok,
  paginate,
  parsePagination,
  unprocessable,
} from "@/lib/api/responses";
import { roomsRepo } from "@/lib/api/store";
import { safeJson, validateCreateRoom } from "@/lib/api/validators";

export async function GET(request: NextRequest) {
  const auth = await authorize(request, "READ");
  if (!auth.ok) return auth.response;

  const params = request.nextUrl.searchParams;
  const game = params.get("game");
  const pagination = parsePagination(params);

  const rows = roomsRepo.list(game ? { game } : undefined);
  return ok(paginate(rows, pagination));
}

export async function POST(request: NextRequest) {
  const auth = await authorize(request, "WRITE");
  if (!auth.ok) return auth.response;

  const body = await safeJson(request);
  if (!body) return badRequest("Body must be valid JSON");

  const result = validateCreateRoom(body);
  if (!result.ok) return unprocessable("Invalid room payload", result.errors);

  const room = roomsRepo.upsert({
    id: result.value.id ?? crypto.randomUUID(),
    game: result.value.game,
    name: result.value.name ?? null,
  });
  return ok(room);
}
