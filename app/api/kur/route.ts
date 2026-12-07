import type { NextRequest } from "next/server";
import { errorResponse, jsonResponse, optionsResponse } from "@/lib/cors";
import { fetchExchangeRate, isValidCurrencyCode } from "@/lib/currency";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: NextRequest) {
  const base = (request.nextUrl.searchParams.get("base") ?? "USD")
    .trim()
    .toUpperCase();
  const target = (request.nextUrl.searchParams.get("target") ?? "TRY")
    .trim()
    .toUpperCase();

  if (!isValidCurrencyCode(base) || !isValidCurrencyCode(target)) {
    return errorResponse(
      "Geçersiz para birimi kodu (3 harfli kod kullanın, örn. USD, TRY)",
      400
    );
  }

  try {
    const quote = await fetchExchangeRate(base, target);
    return jsonResponse(quote, 200);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Harici döviz servisi şu anda yanıt vermiyor.";
    return errorResponse(message, 502);
  }
}
