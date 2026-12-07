import { jsonResponse, optionsResponse } from "@/lib/cors";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET() {
  return jsonResponse({ ok: true }, 200);
}
