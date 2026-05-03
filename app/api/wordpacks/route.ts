import type { NextRequest } from "next/server";
import { authorize } from "@/lib/api/auth";
import {
  badRequest,
  conflict,
  created,
  ok,
  paginate,
  parsePagination,
  unprocessable,
} from "@/lib/api/responses";
import { wordPacksRepo } from "@/lib/api/store";
import { safeJson, validateCreateWordPack } from "@/lib/api/validators";
import type { Difficulty } from "@/views/GameViews/AliasView/components/GameSection/consts";

export async function GET(request: NextRequest) {
  const auth = await authorize(request, "READ");
  if (!auth.ok) return auth.response;

  const params = request.nextUrl.searchParams;
  const difficulty = params.get("difficulty");
  const pagination = parsePagination(params);

  let rows = wordPacksRepo.list();
  if (difficulty) {
    rows = rows.filter((p) => p.difficulty === (difficulty as Difficulty));
  }
  return ok(paginate(rows, pagination));
}

export async function POST(request: NextRequest) {
  const auth = await authorize(request, "WRITE");
  if (!auth.ok) return auth.response;

  const body = await safeJson(request);
  if (!body) return badRequest("Body must be valid JSON");

  const result = validateCreateWordPack(body);
  if (!result.ok)
    return unprocessable("Invalid word pack payload", result.errors);

  if (result.value.id && wordPacksRepo.get(result.value.id)) {
    return conflict(`Word pack ${result.value.id} already exists`);
  }

  const pack = wordPacksRepo.create(result.value);
  return created(pack, `/api/wordpacks/${pack.id}`);
}
