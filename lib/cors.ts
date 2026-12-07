import { NextResponse } from "next/server";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

/** Returns a JSON response with standard CORS headers. */
export function jsonResponse(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: CORS_HEADERS });
}

/** Returns a standard {"error": "..."} JSON response with CORS headers. */
export function errorResponse(message: string, status: number): NextResponse {
  return jsonResponse({ error: message }, status);
}

/** Handles CORS preflight OPTIONS requests without authentication. */
export function optionsResponse(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}
