import type { NextRequest } from "next/server";
import { authorize } from "@/lib/api/auth";
import {
  badRequest,
  created,
  ok,
  paginate,
  parsePagination,
  unprocessable,
} from "@/lib/api/responses";
import { teamsRepo } from "@/lib/api/store";
import { safeJson, validateCreateTeam } from "@/lib/api/validators";

export async function GET(request: NextRequest) {
  const auth = await authorize(request, "READ");
  if (!auth.ok) return auth.response;

  const pagination = parsePagination(request.nextUrl.searchParams);
  const all = teamsRepo.list();
  return ok(paginate(all, pagination));
}

export async function POST(request: NextRequest) {
  const auth = await authorize(request, "WRITE");
  if (!auth.ok) return auth.response;

  const body = await safeJson(request);
  if (!body) return badRequest("Body must be valid JSON");

  const result = validateCreateTeam(body);
  if (!result.ok) return unprocessable("Invalid team payload", result.errors);

  const team = teamsRepo.create(result.value);
  return created(team, `/api/teams/${team.id}`);
}
