import { NextResponse } from "next/server";

const ALLOWED_LOCAL_ORIGINS = new Set([
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
]);

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Guards local-only Studio Admin API routes.
 * - Hard-blocks all requests outside development (returns 404).
 * - Enforces same-origin localhost checks on mutating requests (CSRF protection).
 * - Requires a matching `x-admin-token` header against `process.env.ADMIN_LOCAL_TOKEN`.
 */
export function guardAdmin(req: Request): NextResponse | null {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.headers.get("origin");
    if (!origin || !ALLOWED_LOCAL_ORIGINS.has(origin)) {
      return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
    }
  }

  const expected = process.env.ADMIN_LOCAL_TOKEN?.trim();
  const provided = req.headers.get("x-admin-token")?.trim() ?? "";

  if (!expected || !provided || !constantTimeEqual(provided, expected)) {
    return NextResponse.json(
      { error: "Unauthorized: set ADMIN_LOCAL_TOKEN in .env.local" },
      { status: 401 },
    );
  }

  return null;
}
