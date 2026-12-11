import { NextResponse } from "next/server";
import { guardAdmin } from "@/app/lib/adminGuard";
import { isValidHexColor } from "@/app/utils/safeUrl";

export async function GET(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const data = readFileSync(join(process.cwd(), "app/data/value-colors.json"), "utf-8");
  return NextResponse.json(JSON.parse(data));
}

export async function POST(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { writeFileSync } = await import("fs");
  const { join } = await import("path");
  const body = await req.json();

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const sanitized: Record<string, string> = {};
  for (const [key, val] of Object.entries(body as Record<string, unknown>)) {
    if (!key.trim() || !isValidHexColor(val)) {
      return NextResponse.json({ error: `Invalid color value for "${key}"` }, { status: 400 });
    }
    sanitized[key] = val.trim();
  }

  writeFileSync(
    join(process.cwd(), "app/data/value-colors.json"),
    JSON.stringify(sanitized, null, 2),
    "utf-8",
  );
  return NextResponse.json({ ok: true });
}
