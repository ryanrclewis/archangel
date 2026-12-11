import { NextResponse } from "next/server";
import { guardAdmin } from "@/app/lib/adminGuard";
import { sanitizeImageFilename } from "@/app/utils/safeUrl";

export async function GET(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const data = readFileSync(join(process.cwd(), "app/data/site-config.json"), "utf-8");
  return NextResponse.json(JSON.parse(data));
}

export async function POST(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { readFileSync, writeFileSync } = await import("fs");
  const { join } = await import("path");
  const configPath = join(process.cwd(), "app/data/site-config.json");
  const existing = JSON.parse(readFileSync(configPath, "utf-8"));
  const body = await req.json();

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const updates = body as Record<string, unknown>;
  const allowed: Record<string, string | null> = {};

  if (typeof updates.contactEmail === "string") {
    const email = updates.contactEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid contactEmail" }, { status: 400 });
    }
    allowed.contactEmail = email;
  }

  if (typeof updates.twitterHandle === "string") {
    const handle = updates.twitterHandle.trim();
    if (handle && !/^@?[a-zA-Z0-9_]{1,30}$/.test(handle)) {
      return NextResponse.json({ error: "Invalid twitterHandle" }, { status: 400 });
    }
    allowed.twitterHandle = handle;
  }

  if (typeof updates.backgroundImage === "string") {
    const safeImg = sanitizeImageFilename(updates.backgroundImage);
    if (!safeImg) {
      return NextResponse.json({ error: "Invalid backgroundImage filename" }, { status: 400 });
    }
    allowed.backgroundImage = safeImg;
  }

  if (typeof updates.activeTheme === "string" || updates.activeTheme === null) {
    if (typeof updates.activeTheme === "string" && !/^[a-z0-9-]+$/i.test(updates.activeTheme)) {
      return NextResponse.json({ error: "Invalid activeTheme id" }, { status: 400 });
    }
    allowed.activeTheme = updates.activeTheme;
  }

  const merged = { ...existing, ...allowed };
  writeFileSync(configPath, JSON.stringify(merged, null, 2), "utf-8");
  return NextResponse.json({ ok: true, config: merged });
}
