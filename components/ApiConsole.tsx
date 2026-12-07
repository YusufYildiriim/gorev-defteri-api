"use client";

import { useState, useSyncExternalStore } from "react";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

interface ConsoleResponse {
  status: number;
  statusText: string;
  durationMs: number;
  bodyText: string;
  isJson: boolean;
}

const METHODS: HttpMethod[] = ["GET", "POST", "PUT", "DELETE"];
const subscribeNoop = () => () => {};
const getClientOrigin = () => window.location.origin;
const getServerOrigin = () => "";

function getStatusBadgeClasses(status: number): string {
  if (status >= 200 && status < 300) {
    return "bg-emerald-100 text-emerald-800 border-emerald-300";
  }
  if (status >= 400 && status < 500) {
    return "bg-amber-100 text-amber-900 border-amber-300";
  }
  return "bg-rose-100 text-rose-800 border-rose-300";
}

function buildTargetUrl(baseUrl: string, path: string): string {
  const cleanBase = baseUrl.trim().replace(/\/+$/, "");
  const cleanPath = path.trim().startsWith("/")
    ? path.trim()
    : `/${path.trim()}`;
  return `${cleanBase}${cleanPath}`;
}

export function ApiConsole() {
  const ownOrigin = useSyncExternalStore(
    subscribeNoop,
    getClientOrigin,
    getServerOrigin
  );
  const [customServerUrl, setCustomServerUrl] = useState<string | null>(null);
  const serverUrl = customServerUrl ?? ownOrigin;
  const [method, setMethod] = useState<HttpMethod>("GET");
  const [path, setPath] = useState("/api/tasks");
  const [token, setToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [response, setResponse] = useState<ConsoleResponse | null>(null);

  function applyPreset(preset: "list" | "create" | "no-auth" | "ping" | "update" | "delete") {
    setNetworkError(null);
    if (preset === "list") {
      setMethod("GET");
      setPath("/api/tasks");
      setBody("");
    } else if (preset === "create") {
      setMethod("POST");
      setPath("/api/tasks");
      setBody('{\n  "title": "Konsoldan eklenen görev"\n}');
    } else if (preset === "no-auth") {
      setMethod("GET");
      setPath("/api/tasks");
      setBody("");
      setToken("");
    } else if (preset === "ping") {
      setMethod("GET");
      setPath("/api/ping");
      setBody("");
    } else if (preset === "update") {
      setMethod("PUT");
      setPath("/api/tasks/1");
      setBody('{\n  "done": true\n}');
    } else if (preset === "delete") {
      setMethod("DELETE");
      setPath("/api/tasks/1");
      setBody("");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNetworkError(null);
    setResponse(null);

    const trimmedBase = serverUrl.trim();
    if (!/^https?:\/\//i.test(trimmedBase)) {
      setNetworkError(
        "Sunucu adresi http:// veya https:// ile başlamalıdır (örn. https://proje.vercel.app)."
      );
      return;
    }

    const targetUrl = buildTargetUrl(trimmedBase, path);
    const headers: Record<string, string> = {};
    const trimmedToken = token.trim();
    if (trimmedToken) {
      headers["Authorization"] = `Bearer ${trimmedToken}`;
    }

    const fetchOptions: RequestInit = {
      method,
      headers,
    };

    if (method === "POST" || method === "PUT") {
      headers["Content-Type"] = "application/json";
      fetchOptions.body = body;
    }

    setLoading(true);
    const startedAt = performance.now();

    try {
      const res = await fetch(targetUrl, fetchOptions);
      const durationMs = Math.round(performance.now() - startedAt);
      const rawText = await res.text();

      let formattedBody = rawText;
      let isJson = false;
      if (rawText) {
        try {
          const parsed: unknown = JSON.parse(rawText);
          formattedBody = JSON.stringify(parsed, null, 2);
          isJson = true;
        } catch {
          formattedBody = rawText;
        }
      }

      setResponse({
        status: res.status,
        statusText: res.statusText,
        durationMs,
        bodyText: formattedBody,
        isJson,
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Bilinmeyen ağ hatası";
      setNetworkError(
        `İstek başarısız oldu (${detail}). Hedef sunucu kapalı olabilir, adres hatalı olabilir veya hedef API CORS başlıklarını döndürmüyor olabilir.`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-slate-900">API Test Konsolu</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kendi API&apos;nizi veya bir sınıf arkadaşınızın Vercel adresini
            buradan doğrudan test edin.
          </p>
        </div>

        <div className="mb-5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Hazır Örnekler
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset("list")}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              Listele
            </button>
            <button
              type="button"
              onClick={() => applyPreset("create")}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              Görev ekle
            </button>
            <button
              type="button"
              onClick={() => applyPreset("no-auth")}
              className="px-3.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold hover:bg-amber-100 transition-colors cursor-pointer"
            >
              Anahtarsız dene
            </button>
            <button
              type="button"
              onClick={() => applyPreset("ping")}
              className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Ping
            </button>
            <button
              type="button"
              onClick={() => applyPreset("update")}
              className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Güncelle (PUT)
            </button>
            <button
              type="button"
              onClick={() => applyPreset("delete")}
              className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-medium hover:bg-slate-200 transition-colors cursor-pointer"
            >
              Sil (DELETE)
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="server-url"
                className="text-xs font-semibold text-slate-700"
              >
                Sunucu Adresi (Base URL)
              </label>
              {ownOrigin && serverUrl !== ownOrigin && (
                <button
                  type="button"
                  onClick={() => setCustomServerUrl(null)}
                  className="text-xs font-medium text-indigo-600 hover:underline cursor-pointer"
                >
                  Kendi sunucuma dön
                </button>
              )}
            </div>
            <input
              id="server-url"
              type="url"
              value={serverUrl}
              onChange={(e) => setCustomServerUrl(e.target.value)}
              placeholder="https://ornek-proje.vercel.app"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3">
            <div>
              <label
                htmlFor="http-method"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Yöntem
              </label>
              <select
                id="http-method"
                value={method}
                onChange={(e) => setMethod(e.target.value as HttpMethod)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none"
              >
                {METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="api-path"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Adres Yolu (Endpoint)
              </label>
              <input
                id="api-path"
                type="text"
                value={path}
                onChange={(e) => setPath(e.target.value)}
                placeholder="/api/tasks"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="api-token"
                className="text-xs font-semibold text-slate-700"
              >
                Token (<code>Authorization: Bearer &lt;token&gt;</code>)
              </label>
              <button
                type="button"
                onClick={() => setShowToken((prev) => !prev)}
                className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {showToken ? "Gizle" : "Göster"}
              </button>
            </div>
            <input
              id="api-token"
              type={showToken ? "text" : "password"}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="tk_... (boş bırakırsanız anahtarsız istek gider)"
              autoComplete="off"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="json-body"
                className="text-xs font-semibold text-slate-700"
              >
                JSON Gövdesi
              </label>
              <span className="text-xs text-slate-400">
                {method === "POST" || method === "PUT"
                  ? "İstek gövdesinde gönderilir"
                  : `${method} isteklerinde gövde gönderilmez`}
              </span>
            </div>
            <textarea
              id="json-body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder='{"title": "Örnek görev"}'
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-slate-500 font-mono truncate">
              Hedef: {serverUrl ? buildTargetUrl(serverUrl, path) : path}
            </span>
            <button
              type="submit"
              disabled={loading}
              className="shrink-0 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? "Gönderiliyor..." : "İsteği Gönder"}
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-bold text-slate-900">Yanıt</h2>
          {response && (
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-bold border ${getStatusBadgeClasses(
                  response.status
                )}`}
              >
                {response.status} {response.statusText}
              </span>
              <span className="text-xs text-slate-500 font-mono">
                {response.durationMs} ms
              </span>
            </div>
          )}
        </div>

        {loading && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
            İstek gönderiliyor, yanıt bekleniyor...
          </div>
        )}

        {!loading && networkError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <p className="font-semibold mb-1">Ağ / CORS Hatası</p>
            <p>{networkError}</p>
          </div>
        )}

        {!loading && !networkError && !response && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            Henüz istek gönderilmedi. Yukarıdan bir hazır örnek seçin veya kendi
            isteğinizi gönderin.
          </div>
        )}

        {!loading && response && (
          <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs sm:text-sm font-mono overflow-x-auto leading-relaxed">
            {response.bodyText || "(Boş yanıt gövdesi)"}
          </pre>
        )}
      </section>
    </div>
  );
}
