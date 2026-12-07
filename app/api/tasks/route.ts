import type { NextRequest } from "next/server";
import { verifyApiKey } from "@/lib/auth";
import { errorResponse, jsonResponse, optionsResponse } from "@/lib/cors";
import { createTask, listTasks } from "@/lib/tasks-repo";

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: NextRequest) {
  const authError = verifyApiKey(request);
  if (authError) {
    return authError;
  }

  try {
    const tasks = await listTasks();
    return jsonResponse(tasks, 200);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Görevler alınırken sunucu hatası oluştu";
    return errorResponse(message, 500);
  }
}

export async function POST(request: NextRequest) {
  const authError = verifyApiKey(request);
  if (authError) {
    return authError;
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

  const title = (body as { title?: unknown }).title;
  if (typeof title !== "string" || title.trim().length === 0) {
    return errorResponse("Başlık boş olamaz", 400);
  }

  try {
    const created = await createTask(title);
    return jsonResponse(created, 201);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Görev eklenirken sunucu hatası oluştu";
    return errorResponse(message, 500);
  }
}
