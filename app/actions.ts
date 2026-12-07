"use server";

import { revalidatePath } from "next/cache";
import {
  createTask,
  deleteTask,
  listTasks,
  updateTask,
} from "@/lib/tasks-repo";
import type { Task } from "@/lib/types";

type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Fetches the latest task list from Supabase for the public web UI. */
export async function refreshTasksAction(): Promise<ActionResult<Task[]>> {
  try {
    const tasks = await listTasks();
    return { ok: true, data: tasks };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Görevler yüklenemedi.",
    };
  }
}

/** Creates a new task from the web page without exposing API_KEY to the browser. */
export async function addTaskAction(title: string): Promise<ActionResult<Task>> {
  const trimmed = title.trim();
  if (!trimmed) {
    return { ok: false, error: "Görev başlığı boş olamaz." };
  }

  try {
    const task = await createTask(trimmed);
    revalidatePath("/");
    return { ok: true, data: task };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Görev eklenemedi.",
    };
  }
}

/** Toggles a task's done status from the web page. */
export async function toggleTaskAction(
  id: number,
  nextDone: boolean
): Promise<ActionResult<Task>> {
  try {
    const updated = await updateTask(id, { done: nextDone });
    if (!updated) {
      return { ok: false, error: "Görev bulunamadı." };
    }
    revalidatePath("/");
    return { ok: true, data: updated };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Görev güncellenemedi.",
    };
  }
}

/** Deletes a task from the web page. */
export async function deleteTaskAction(
  id: number
): Promise<ActionResult<{ deleted: number }>> {
  try {
    const deletedId = await deleteTask(id);
    if (deletedId === null) {
      return { ok: false, error: "Görev bulunamadı." };
    }
    revalidatePath("/");
    return { ok: true, data: { deleted: deletedId } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Görev silinemedi.",
    };
  }
}
