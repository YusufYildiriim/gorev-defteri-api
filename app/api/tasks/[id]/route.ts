import type { NextRequest } from "next/server";
import { verifyApiKey } from "@/lib/auth";
import { errorResponse, jsonResponse, optionsResponse } from "@/lib/cors";
import {
  deleteTask,
  getTaskById,
  parseTaskId,
  updateTask,
} from "@/lib/tasks-repo";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: NextRequest, context: RouteContext) {
  const authError = verifyApiKey(request);
  if (authError) {
    return authError;
  }

  const { id: rawId } = await context.params;
  const id = parseTaskId(rawId);
  if (id === null) {
    return errorResponse("Bu numaralı görev yok", 404);
  }

  try {
    const task = await getTaskById(id);
    if (!task) {
      return errorResponse("Bu numaralı görev yok", 404);
    }
    return jsonResponse(task, 200);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Görev getirilirken sunucu hatası oluştu";
    return errorResponse(message, 500);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const authError = verifyApiKey(request);
  if (authError) {
    return authError;
  }

  const { id: rawId } = await context.params;
  const id = parseTaskId(rawId);
  if (id === null) {
    return errorResponse("Bu numaralı görev yok", 404);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse("Geçersiz JSON gövdesi", 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return errorResponse("İstek gövdesi JSON nesnesi olmalıdır", 400);
  }

  const { title, done } = body as { title?: unknown; done?: unknown };
  const updates: { title?: string; done?: boolean } = {};

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim().length === 0) {
      return errorResponse("Başlık boş olamaz", 400);
    }
    updates.title = title;
  }

  if (done !== undefined) {
    if (typeof done !== "boolean") {
      return errorResponse("done alanı true veya false olmalıdır", 400);
    }
    updates.done = done;
  }

  try {
    const updated = await updateTask(id, updates);
    if (!updated) {
      return errorResponse("Bu numaralı görev yok", 404);
    }
    return jsonResponse(updated, 200);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Görev güncellenirken sunucu hatası oluştu";
    return errorResponse(message, 500);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const authError = verifyApiKey(request);
  if (authError) {
    return authError;
  }

  const { id: rawId } = await context.params;
  const id = parseTaskId(rawId);
  if (id === null) {
    return errorResponse("Bu numaralı görev yok", 404);
  }

  try {
    const deletedId = await deleteTask(id);
    if (deletedId === null) {
      return errorResponse("Bu numaralı görev yok", 404);
    }
    return jsonResponse({ deleted: deletedId }, 200);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Görev silinirken sunucu hatası oluştu";
    return errorResponse(message, 500);
  }
}
