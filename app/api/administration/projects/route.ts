import { NextResponse } from "next/server";

export async function GET() {
  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const fileContents = readFileSync(join(process.cwd(), "app/data/projects.json"), "utf-8");
  return NextResponse.json(JSON.parse(fileContents));
}

export async function POST(request: Request) {
  const { writeFileSync } = await import("fs");
  const { join } = await import("path");
  const projectRecords = await request.json();
  writeFileSync(
    join(process.cwd(), "app/data/projects.json"),
    JSON.stringify(projectRecords, null, 2),
    "utf-8",
  );
  return NextResponse.json({ succeeded: true });
}
