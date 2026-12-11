import { NextResponse } from "next/server";
import { guardAdmin } from "@/app/lib/adminGuard";
import { sanitizeUrl } from "@/app/utils/safeUrl";

export async function GET(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const data = readFileSync(join(process.cwd(), "app/data/projects-data.json"), "utf-8");
  return NextResponse.json(JSON.parse(data));
}

const SEARCH_INDEX_KEYS = [
  "id",
  "hidden",
  "featured",
  "featuredOrder",
  "archived",
  "section",
  "name",
  "emoji",
  "type",
  "status",
  "tagline",
  "description",
  "url",
  "clients",
  "values",
] as const;

function sanitizePositiveInt(val: unknown, max = 4096): number | undefined {
  if (typeof val !== "number" || !Number.isFinite(val)) return undefined;
  const rounded = Math.round(val);
  if (rounded < 1 || rounded > max) return undefined;
  return rounded;
}

function sanitizeProjectRecord(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const project = { ...(raw as Record<string, unknown>) };

  if (typeof project.id !== "string" || !/^[a-z0-9-]+$/i.test(project.id.trim())) {
    return null;
  }
  if (typeof project.name !== "string" || !project.name.trim()) {
    return null;
  }

  if (typeof project.featuredOrder === "number") {
    project.featuredOrder = Number.isFinite(project.featuredOrder)
      ? Math.round(project.featuredOrder)
      : 0;
  }

  if (typeof project.url === "string") {
    const safe = sanitizeUrl(project.url);
    if (safe) project.url = safe;
    else delete project.url;
  }

  if (Array.isArray(project.externalLinks)) {
    const cleaned = project.externalLinks
      .filter((l): l is { label: string; href: string } => Boolean(l && typeof l === "object"))
      .map((l) => ({
        label: typeof l.label === "string" ? l.label : "",
        href: sanitizeUrl(l.href) ?? "",
      }))
      .filter((l) => l.label.trim() && l.href);
    if (cleaned.length > 0) project.externalLinks = cleaned;
    else delete project.externalLinks;
  }

  if (project.embed && typeof project.embed === "object" && !Array.isArray(project.embed)) {
    const rawEmbed = project.embed as Record<string, unknown>;
    const safeSrc = sanitizeUrl(typeof rawEmbed.src === "string" ? rawEmbed.src : "", {
      allowMailto: false,
      allowHash: false,
    });
    if (safeSrc) {
      project.embed = {
        src: safeSrc,
        ...(typeof rawEmbed.title === "string" && rawEmbed.title.trim()
          ? { title: rawEmbed.title.trim() }
          : {}),
        ...(sanitizePositiveInt(rawEmbed.width) !== undefined
          ? { width: sanitizePositiveInt(rawEmbed.width) }
          : {}),
        ...(sanitizePositiveInt(rawEmbed.height) !== undefined
          ? { height: sanitizePositiveInt(rawEmbed.height) }
          : {}),
      };
    } else {
      delete project.embed;
    }
  }

  return project;
}

export async function POST(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { writeFileSync } = await import("fs");
  const { join } = await import("path");
  const body = await req.json();

  if (!Array.isArray(body)) {
    return NextResponse.json({ error: "Expected an array of projects" }, { status: 400 });
  }

  const projects: Record<string, unknown>[] = [];
  for (const item of body) {
    const sanitized = sanitizeProjectRecord(item);
    if (!sanitized) {
      return NextResponse.json({ error: "Invalid project entry in payload" }, { status: 400 });
    }
    projects.push(sanitized);
  }

  writeFileSync(
    join(process.cwd(), "app/data/projects-data.json"),
    JSON.stringify(projects, null, 2),
    "utf-8",
  );

  const searchIndex = projects
    .filter((p) => !p.hidden)
    .map((p) => {
      const entry: Record<string, unknown> = {};
      for (const key of SEARCH_INDEX_KEYS) {
        if (key in p) entry[key] = p[key];
      }
      return entry;
    });

  writeFileSync(
    join(process.cwd(), "app/data/projects-search.json"),
    JSON.stringify(searchIndex, null, 2),
    "utf-8",
  );

  return NextResponse.json({ ok: true });
}
