import { NextResponse } from "next/server";
import { guardAdmin } from "@/app/lib/adminGuard";

const MANAGED_FILES = [
  "app/data/projects-data.json",
  "app/data/projects-search.json",
  "app/data/value-colors.json",
  "app/data/typewriter-phrases.json",
  "app/data/site-config.json",
  "app/data/themes.json",
  "app/globals.css",
  "public",
];

export async function POST(req: Request) {
  const denied = guardAdmin(req);
  if (denied) return denied;

  const { execFileSync } = await import("child_process");
  const body = await req.json().catch(() => ({}));
  const rawMessage = typeof body?.message === "string" ? body.message : "admin: update content";
  const message =
    rawMessage
      .replace(/[\r\n\u0000-\u001F\u007F]+/g, " ")
      .trim()
      .slice(0, 200) || "admin: update content";

  const ROOT = process.cwd();

  function runGit(args: string[]) {
    return execFileSync("git", args, { cwd: ROOT, encoding: "utf-8" }).trim();
  }

  try {
    runGit(["add", "--", ...MANAGED_FILES]);

    const staged = runGit(["diff", "--cached", "--name-only"]);
    if (!staged) {
      return NextResponse.json({ ok: true, skipped: true, message: "Nothing to commit" });
    }

    runGit(["commit", "-m", message]);
    runGit(["push"]);
    execFileSync("npm", ["run", "deploy:vinext"], { cwd: ROOT, encoding: "utf-8" });

    const sha = runGit(["rev-parse", "--short", "HEAD"]);
    return NextResponse.json({ ok: true, sha });
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error }, { status: 500 });
  }
}
