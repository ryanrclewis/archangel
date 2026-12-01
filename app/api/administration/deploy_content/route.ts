import { NextResponse } from "next/server";

const MANAGED_PATHS = [
  "app/data/projects.json",
  "app/data/principle_colors.json",
  "app/data/headline_phrases.json",
  "app/data/site_configuration.json",
  "app/data/themes.json",
  "app/global_styles.css",
  "public",
];

export async function POST(request: Request) {
  const { execSync } = await import("child_process");
  const requestBody: { commitMessage?: string } = await request.json().catch(() => ({}));
  const commitMessage =
    requestBody.commitMessage?.trim() || "Update managed site content and configuration";
  const repositoryRoot = process.cwd();

  function executeCommand(commandLine: string): string {
    return execSync(commandLine, { cwd: repositoryRoot, encoding: "utf-8" }).trim();
  }

  try {
    executeCommand(`git add ${MANAGED_PATHS.join(" ")}`);

    const stagedPaths = executeCommand("git diff --cached --name-only");
    if (!stagedPaths) {
      return NextResponse.json({
        succeeded: true,
        skipped: true,
        message: "No modified files require deployment.",
      });
    }

    executeCommand(`git commit -m "${commitMessage.replace(/"/g, '\\"')}"`);
    executeCommand("git push");
    executeCommand("npm run deploy_worker");

    const commitRevision = executeCommand("git rev-parse --short HEAD");
    return NextResponse.json({ succeeded: true, commitRevision });
  } catch (caughtError) {
    const errorMessage =
      caughtError instanceof Error ? caughtError.message : String(caughtError);
    return NextResponse.json({ succeeded: false, errorMessage }, { status: 500 });
  }
}
