import { getSupabaseClient } from "./supabase";
import type { Task } from "./types";

interface TaskRow {
  id: number;
  title: string;
  done: boolean;
  created_at: string;
}

const INITIAL_TASKS: ReadonlyArray<{ title: string; done: boolean }> = [
  { title: "Ödevi bitir", done: false },
  { title: "Kütüphaneden kitap al", done: true },
  { title: "Sunumu hazırla", done: false },
];

let seedCompleted = false;
let seedPromise: Promise<void> | null = null;

function mapRowToTask(row: TaskRow): Task {
  return {
    id: Number(row.id),
    title: row.title,
    done: Boolean(row.done),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

/** Parses a route :id string into a positive safe integer, or returns null. */
export function parseTaskId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) {
    return null;
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

async function ensureInitialSeed(): Promise<void> {
  if (seedCompleted) {
    return;
  }
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    const supabase = getSupabaseClient();
    const { data: meta, error: metaError } = await supabase
      .from("app_meta")
      .select("value")
      .eq("key", "initial_seed_done")
      .maybeSingle();

    if (metaError) {
      throw new Error(`Veri tabanı kontrol hatası: ${metaError.message}`);
    }

    if (meta?.value === "true") {
      seedCompleted = true;
      return;
    }

    const { data: existing, error: existingError } = await supabase
      .from("tasks")
      .select("id")
      .limit(1);

    if (existingError) {
      throw new Error(`Görev kontrol hatası: ${existingError.message}`);
    }

    if (!existing || existing.length === 0) {
      const { error: insertError } = await supabase
        .from("tasks")
        .insert(INITIAL_TASKS.map((t) => ({ title: t.title, done: t.done })));

      if (insertError) {
        throw new Error(`Hazır görev ekleme hatası: ${insertError.message}`);
      }
    }

    const { error: upsertError } = await supabase
      .from("app_meta")
      .upsert({ key: "initial_seed_done", value: "true" }, { onConflict: "key" });

    if (upsertError) {
      throw new Error(`Seed durumu kayıt hatası: ${upsertError.message}`);
    }

    seedCompleted = true;
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}

/** Lists all tasks ordered by ascending id, seeding initial tasks once on first run. */
export async function listTasks(): Promise<Task[]> {
  await ensureInitialSeed();
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("id, title, done, created_at")
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Görevler listelenemedi: ${error.message}`);
  }

  return (data ?? []).map((row) => mapRowToTask(row as TaskRow));
}

/** Fetches a single task by integer id, or returns null when not found. */
export async function getTaskById(id: number): Promise<Task | null> {
  await ensureInitialSeed();
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("id, title, done, created_at")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Görev getirilemedi: ${error.message}`);
  }

  return data ? mapRowToTask(data as TaskRow) : null;
}

/** Inserts a new task with done=false and returns the created task object. */
export async function createTask(title: string): Promise<Task> {
  await ensureInitialSeed();
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("tasks")
    .insert({ title: title.trim(), done: false })
    .select("id, title, done, created_at")
    .single();

  if (error || !data) {
    throw new Error(`Görev eklenemedi: ${error?.message ?? "Bilinmeyen hata"}`);
  }

  return mapRowToTask(data as TaskRow);
}

/** Updates a task's title and/or done status, returning null if not found. */
export async function updateTask(
  id: number,
  updates: { title?: string; done?: boolean }
): Promise<Task | null> {
  await ensureInitialSeed();
  const supabase = getSupabaseClient();

  const patch: Record<string, unknown> = {};
  if (updates.title !== undefined) {
    patch.title = updates.title.trim();
  }
  if (updates.done !== undefined) {
    patch.done = updates.done;
  }

  if (Object.keys(patch).length === 0) {
    return getTaskById(id);
  }

  const { data, error } = await supabase
    .from("tasks")
    .update(patch)
    .eq("id", id)
    .select("id, title, done, created_at")
    .maybeSingle();

  if (error) {
    throw new Error(`Görev güncellenemedi: ${error.message}`);
  }

  return data ? mapRowToTask(data as TaskRow) : null;
}

/** Deletes a task by id, returning the deleted id or null if not found. */
export async function deleteTask(id: number): Promise<number | null> {
  await ensureInitialSeed();
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Görev silinemedi: ${error.message}`);
  }

  return data ? Number(data.id) : null;
}
