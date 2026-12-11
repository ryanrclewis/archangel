import { NextResponse } from "next/server";

export async function GET() {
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

export async function POST(req: Request) {
  const { writeFileSync } = await import("fs");
  const { join } = await import("path");
  const projects = await req.json();
  writeFileSync(
    join(process.cwd(), "app/data/projects-data.json"),
    JSON.stringify(projects, null, 2),
    "utf-8",
  );
  if (Array.isArray(projects)) {
    const searchIndex = projects
      .filter((p: Record<string, unknown>) => !p.hidden)
      .map((p: Record<string, unknown>) => {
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
  }
  return NextResponse.json({ ok: true });
}
