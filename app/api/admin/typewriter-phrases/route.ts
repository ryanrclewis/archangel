import { NextResponse } from "next/server";
import { guardAdmin } from "@/app/lib/adminGuard";
import { sanitizeUrl } from "@/app/utils/safeUrl";

export async function GET(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const data = readFileSync(join(process.cwd(), "app/data/typewriter-phrases.json"), "utf-8");
  return NextResponse.json(JSON.parse(data));
}

export async function POST(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { writeFileSync } = await import("fs");
  const { join } = await import("path");
  const body = await req.json();

  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Expected an array of phrases" }, { status: 400 });
  }

  const sanitized = body
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
    .map((item) => {
      const text = typeof item.text === "string" ? item.text : "";
      const safeLink = typeof item.link === "string" ? sanitizeUrl(item.link) : undefined;
      return {
        text,
        ...(safeLink ? { link: safeLink } : {}),
        ...(typeof item.enabled === "boolean" ? { enabled: item.enabled } : {}),
      };
    });

  writeFileSync(
    join(process.cwd(), "app/data/typewriter-phrases.json"),
    JSON.stringify(sanitized, null, 2),
    "utf-8",
  );
  return NextResponse.json({ ok: true });
}
