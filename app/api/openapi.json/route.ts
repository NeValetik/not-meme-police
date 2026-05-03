import { openApiSpec } from "@/lib/api/openapi";

export async function GET() {
  return Response.json(openApiSpec);
}
