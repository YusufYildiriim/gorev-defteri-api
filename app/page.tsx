import Link from "next/link";
import { CurrencyWidget } from "@/components/CurrencyWidget";
import { TaskBoard } from "@/components/TaskBoard";
import { isSupabaseConfigured } from "@/lib/supabase";
import { listTasks } from "@/lib/tasks-repo";
import type { Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialTasks: Task[] = [];
  let dbError: string | null = null;

  if (!isSupabaseConfigured()) {
    dbError =
      "Supabase bağlantı bilgileri henüz tanımlanmamış (SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY).";
  } else {
    try {
      initialTasks = await listTasks();
    } catch (err) {
      dbError =
        err instanceof Error
          ? err.message
          : "Veri tabanına bağlanılırken beklenmeyen bir hata oluştu.";
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <TaskBoard initialTasks={initialTasks} dbError={dbError} />
        </div>

        <div className="space-y-6">
          <CurrencyWidget />

          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-2">
              API &amp; Test Araçları
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed mb-3">
              Web sayfası herkese açıktır. Programatik{" "}
              <code className="text-indigo-700 font-mono">/api/tasks</code>{" "}
              uç noktaları ise <code>Authorization: Bearer</code> başlığında
              API anahtarı ister.
            </p>
            <div className="flex flex-col gap-2">
              <Link
                href="/konsol"
                className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                API Test Konsolunu Aç →
              </Link>
              <Link
                href="/nasil-calisir"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Nasıl Çalışır? Notunu Oku
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
