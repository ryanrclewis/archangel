import { NextResponse } from "next/server";
import { guardAdmin } from "@/app/lib/adminGuard";
import { sanitizeImageFilename } from "@/app/utils/safeUrl";

export async function GET(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const themes = JSON.parse(readFileSync(join(process.cwd(), "app/data/themes.json"), "utf-8"));
  const config = JSON.parse(readFileSync(join(process.cwd(), "app/data/site-config.json"), "utf-8"));
  return NextResponse.json({ themes, activeTheme: config.activeTheme ?? null });
}

export async function POST(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { readFileSync, writeFileSync } = await import("fs");
  const { join } = await import("path");
  const body = await req.json();

  const themesPath = join(process.cwd(), "app/data/themes.json");
  const configPath = join(process.cwd(), "app/data/site-config.json");

  if (body?.action === "apply" && typeof body.id === "string") {
    const themes = JSON.parse(readFileSync(themesPath, "utf-8"));
    const theme = themes.find((t: { id: string }) => t.id === body.id);
    if (!theme) return NextResponse.json({ error: "Theme not found" }, { status: 404 });
    const safeBg = sanitizeImageFilename(theme.backgroundImage);
    const config = JSON.parse(readFileSync(configPath, "utf-8"));
    writeFileSync(
      configPath,
      JSON.stringify(
        { ...config, activeTheme: theme.id, ...(safeBg ? { backgroundImage: safeBg } : {}) },
        null,
        2,
      ),
    );
    return NextResponse.json({ ok: true });
  }

  if (body?.action === "save" && body.theme && typeof body.theme === "object") {
    const raw = body.theme as Record<string, unknown>;
    if (typeof raw.id !== "string" || !/^[a-z0-9-]+$/i.test(raw.id)) {
      return NextResponse.json({ error: "Invalid theme id" }, { status: 400 });
    }
    if (typeof raw.name !== "string" || !raw.name.trim()) {
      return NextResponse.json({ error: "Invalid theme name" }, { status: 400 });
    }
    const safeBg = sanitizeImageFilename(
      typeof raw.backgroundImage === "string" ? raw.backgroundImage : "",
    );
    if (!safeBg) {
      return NextResponse.json({ error: "Invalid theme backgroundImage" }, { status: 400 });
    }
    const cleanTheme = {
      id: raw.id,
      name: raw.name.trim(),
      description: typeof raw.description === "string" ? raw.description : "",
      backgroundImage: safeBg,
      enabledPhrases: Array.isArray(raw.enabledPhrases)
        ? raw.enabledPhrases.filter((p): p is string => typeof p === "string")
        : [],
    };
    const themes = JSON.parse(readFileSync(themesPath, "utf-8"));
    const existing = themes.findIndex((t: { id: string }) => t.id === cleanTheme.id);
    if (existing >= 0) themes[existing] = cleanTheme;
    else themes.push(cleanTheme);
    writeFileSync(themesPath, JSON.stringify(themes, null, 2));
    return NextResponse.json({ ok: true });
  }

  if (body?.action === "delete" && typeof body.id === "string") {
    const themes = JSON.parse(readFileSync(themesPath, "utf-8"));
    writeFileSync(
      themesPath,
      JSON.stringify(themes.filter((t: { id: string }) => t.id !== body.id), null, 2),
    );
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
