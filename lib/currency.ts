import type { CurrencyQuote } from "./types";

interface ExchangeRateApiResponse {
  result?: string;
  base_code?: string;
  time_last_update_utc?: string;
  time_last_update_unix?: number;
  rates?: Record<string, number>;
  "error-type"?: string;
}

export const POPULAR_CURRENCIES = [
  { code: "USD", label: "USD - Amerikan Doları" },
  { code: "EUR", label: "EUR - Euro" },
  { code: "GBP", label: "GBP - İngiliz Sterlini" },
  { code: "TRY", label: "TRY - Türk Lirası" },
  { code: "CHF", label: "CHF - İsviçre Frangı" },
  { code: "JPY", label: "JPY - Japon Yeni" },
] as const;

/** Validates a 3-letter ISO currency code. */
export function isValidCurrencyCode(code: string): boolean {
  return /^[A-Z]{3}$/.test(code);
}

/** Fetches live exchange rate from ExchangeRate-API on the server and returns only required fields. */
export async function fetchExchangeRate(
  base: string,
  target: string
): Promise<CurrencyQuote> {
  const url = `https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`;
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Döviz servisi HTTP ${res.status} hatası döndürdü.`);
  }

  const data = (await res.json()) as ExchangeRateApiResponse;
  if (data.result !== "success" || !data.rates) {
    throw new Error("Döviz servisinden geçerli yanıt alınamadı.");
  }

  const rate = data.rates[target];
  if (typeof rate !== "number" || !Number.isFinite(rate)) {
    throw new Error(`${target} para birimi için kur bulunamadı.`);
  }

  const updatedAt = data.time_last_update_unix
    ? new Date(data.time_last_update_unix * 1000).toISOString()
    : data.time_last_update_utc
      ? new Date(data.time_last_update_utc).toISOString()
      : new Date().toISOString();

  return {
    base,
    target,
    rate,
    updatedAt,
    source: "ExchangeRate-API",
  };
}
