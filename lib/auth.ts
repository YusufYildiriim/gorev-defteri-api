import crypto from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "./cors";

function timingSafeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Validates the API key solely from the Authorization: Bearer <token> header.
 * Rejects ?token= query parameters explicitly per security rules.
 * Returns null when authorized, or an error NextResponse otherwise.
 */
export function verifyApiKey(request: NextRequest): NextResponse | null {
  if (request.nextUrl.searchParams.has("token")) {
    return errorResponse(
      "Anahtar URL parametresi (?token=) ile gönderilemez; Authorization: Bearer başlığını kullanın",
      401
    );
  }

  const expectedKey = process.env.API_KEY?.trim();
  if (!expectedKey) {
    return errorResponse("Sunucuda API_KEY ortam değişkeni tanımlı değil", 500);
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader) {
    return errorResponse("Yetkisiz erişim: Authorization başlığı eksik", 401);
  }

  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const providedKey = match?.[1]?.trim();

  if (!providedKey || !timingSafeEquals(providedKey, expectedKey)) {
    return errorResponse("Yetkisiz erişim: API anahtarı geçersiz", 401);
  }

  return null;
}
