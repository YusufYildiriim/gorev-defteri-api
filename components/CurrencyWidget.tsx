"use client";

import { useEffect, useState } from "react";
import { POPULAR_CURRENCIES } from "@/lib/currency";
import type { CurrencyQuote } from "@/lib/types";

const QUICK_PAIRS: ReadonlyArray<{ base: string; target: string }> = [
  { base: "USD", target: "TRY" },
  { base: "EUR", target: "TRY" },
  { base: "GBP", target: "TRY" },
];

async function requestCurrencyQuote(
  nextBase: string,
  nextTarget: string
): Promise<{ quote: CurrencyQuote | null; error: string | null }> {
  try {
    const res = await fetch(
      `/api/kur?base=${encodeURIComponent(nextBase)}&target=${encodeURIComponent(
        nextTarget
      )}`
    );
    const data = (await res.json()) as CurrencyQuote | { error?: string };

    if (!res.ok || "error" in data) {
      const msg =
        "error" in data && data.error
          ? data.error
          : "Döviz bilgisi alınamadı.";
      return { quote: null, error: msg };
    }

    return { quote: data as CurrencyQuote, error: null };
  } catch {
    return {
      quote: null,
      error: "Sunucu ile bağlantı kurulamadı. Lütfen tekrar deneyin.",
    };
  }
}

export function CurrencyWidget() {
  const [base, setBase] = useState("USD");
  const [target, setTarget] = useState("TRY");
  const [quote, setQuote] = useState<CurrencyQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void requestCurrencyQuote(base, target).then((result) => {
      if (cancelled) return;
      setQuote(result.quote);
      setError(result.error);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [base, target, reloadTick]);

  function selectPair(nextBase: string, nextTarget: string) {
    setLoading(true);
    setError(null);
    setBase(nextBase);
    setTarget(nextTarget);
  }

  function refreshCurrent() {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }

  return (
    <aside className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Canlı Döviz Kuru</h2>
          <p className="text-xs text-slate-500">
            Sunucu uç noktası: <code>/api/kur</code>
          </p>
        </div>
        <button
          type="button"
          onClick={refreshCurrent}
          disabled={loading}
          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {loading ? "Yükleniyor..." : "Yenile"}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {QUICK_PAIRS.map((pair) => {
          const isSelected = base === pair.base && target === pair.target;
          return (
            <button
              key={`${pair.base}-${pair.target}`}
              type="button"
              onClick={() => selectPair(pair.base, pair.target)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                isSelected
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {pair.base}/{pair.target}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 mb-4">
        <label className="block">
          <span className="block text-xs font-medium text-slate-600 mb-1">
            Kaynak
          </span>
          <select
            value={base}
            onChange={(e) => selectPair(e.target.value, target)}
            aria-label="Kaynak para birimi"
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            {POPULAR_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => selectPair(target, base)}
          title="Para birimlerini değiştir"
          aria-label="Para birimlerini yer değiştir"
          className="mb-0.5 h-9 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 text-sm cursor-pointer"
        >
          ⇄
        </button>

        <label className="block">
          <span className="block text-xs font-medium text-slate-600 mb-1">
            Hedef
          </span>
          <select
            value={target}
            onChange={(e) => selectPair(base, e.target.value)}
            aria-label="Hedef para birimi"
            className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none"
          >
            {POPULAR_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-500">
          Güncel kur bilgisi sunucudan alınıyor...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800"
        >
          <p className="font-medium">Harici servis hatası</p>
          <p className="text-xs mt-1 text-rose-700">{error}</p>
          <button
            type="button"
            onClick={refreshCurrent}
            className="mt-2.5 px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 cursor-pointer"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {!loading && quote && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">
            1 {quote.base} karşılığı
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">
            {quote.rate.toLocaleString("tr-TR", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 4,
            })}{" "}
            <span className="text-base font-semibold text-indigo-600">
              {quote.target}
            </span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-col gap-1 text-xs text-slate-500">
            <span>
              Güncellenme:{" "}
              {new Date(quote.updatedAt).toLocaleString("tr-TR", {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </span>
            <span>Kaynak: {quote.source}</span>
          </div>
        </div>
      )}
    </aside>
  );
}
