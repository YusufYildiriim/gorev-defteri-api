"use client";

import { useState, useTransition } from "react";
import {
  addTaskAction,
  deleteTaskAction,
  refreshTasksAction,
  toggleTaskAction,
} from "@/app/actions";
import type { Task } from "@/lib/types";

interface TaskBoardProps {
  initialTasks: Task[];
  dbError: string | null;
}

export function TaskBoard({ initialTasks, dbError }: TaskBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [title, setTitle] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(dbError);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [isAdding, startAdd] = useTransition();
  const [isRefreshing, startRefresh] = useTransition();

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setErrorMsg("Başlık boş olamaz. Lütfen bir görev yazın.");
      return;
    }

    setErrorMsg(null);
    startAdd(async () => {
      const result = await addTaskAction(trimmed);
      if (!result.ok) {
        setErrorMsg(result.error);
        return;
      }
      setTasks((prev) => [...prev, result.data]);
      setTitle("");
    });
  }

  async function handleToggle(task: Task) {
    setErrorMsg(null);
    setBusyId(task.id);
    const result = await toggleTaskAction(task.id, !task.done);
    setBusyId(null);

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    setTasks((prev) =>
      prev.map((item) => (item.id === task.id ? result.data : item))
    );
  }

  async function handleDelete(id: number) {
    setErrorMsg(null);
    setBusyId(id);
    const result = await deleteTaskAction(id);
    setBusyId(null);

    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }

    setTasks((prev) => prev.filter((item) => item.id !== id));
  }

  function handleRefresh() {
    setErrorMsg(null);
    startRefresh(async () => {
      const result = await refreshTasksAction();
      if (!result.ok) {
        setErrorMsg(result.error);
        return;
      }
      setTasks(result.data);
    });
  }

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Görev Listesi</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Toplam {tasks.length} görev · {doneCount} tamamlandı
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isRefreshing || Boolean(dbError)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isRefreshing ? "Yenileniyor..." : "Listeyi Yenile"}
        </button>
      </div>

      {dbError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <p className="font-semibold mb-1">Veri tabanı bağlantısı bekleniyor</p>
          <p className="text-amber-800">{dbError}</p>
          <p className="text-xs text-amber-700 mt-2">
            <code>.env.local</code> (veya Vercel ortam değişkenleri) içine{" "}
            <code>SUPABASE_URL</code> ile <code>SUPABASE_SERVICE_ROLE_KEY</code>{" "}
            bilgilerini girip <code>supabase/schema.sql</code> dosyasını Supabase
            SQL Editor&apos;de çalıştırın.
          </p>
        </div>
      )}

      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2.5 mb-4">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errorMsg && !dbError) setErrorMsg(null);
          }}
          placeholder="Yeni görev başlığı yazın..."
          aria-label="Yeni görev başlığı"
          disabled={isAdding || Boolean(dbError)}
          className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={isAdding || Boolean(dbError)}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer"
        >
          {isAdding ? "Ekleniyor..." : "Görev Ekle"}
        </button>
      </form>

      {errorMsg && !dbError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {errorMsg}
        </div>
      )}

      {!dbError && tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 py-10 px-4 text-center">
          <p className="text-sm font-medium text-slate-700">
            Görev listesi şu an boş.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Yukarıdaki formdan veya <code>POST /api/tasks</code> uç noktasından
            yeni görev ekleyebilirsiniz.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
          {tasks.map((task) => {
            const isBusy = busyId === task.id;
            return (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 px-4 py-3 bg-white hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleToggle(task)}
                    disabled={isBusy}
                    aria-label={
                      task.done
                        ? `"${task.title}" görevini yapılmadı olarak işaretle`
                        : `"${task.title}" görevini yapıldı olarak işaretle`
                    }
                    className={`h-5 w-5 shrink-0 rounded-md border flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 ${
                      task.done
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "border-slate-300 bg-white hover:border-indigo-500"
                    }`}
                  >
                    {task.done && (
                      <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 8.5L6.5 11.5L12.5 4.5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-slate-400">
                        #{task.id}
                      </span>
                      <span
                        className={`text-sm font-medium break-words ${
                          task.done
                            ? "line-through text-slate-400"
                            : "text-slate-800"
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(task)}
                    disabled={isBusy}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer disabled:opacity-50 ${
                      task.done
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                        : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
                    }`}
                  >
                    {task.done ? "Yapıldı" : "Yapılmadı"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    disabled={isBusy}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Sil
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
