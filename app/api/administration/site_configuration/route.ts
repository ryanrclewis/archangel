import { NextResponse } from "next/server";

export async function GET() {
  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const fileContents = readFileSync(
    join(process.cwd(), "app/data/site_configuration.json"),
    "utf-8",
  );
  return NextResponse.json(JSON.parse(fileContents));
}

export async function POST(request: Request) {
  const { readFileSync, writeFileSync } = await import("fs");
  const { join } = await import("path");
  const configurationPath = join(process.cwd(), "app/data/site_configuration.json");
  const existingConfiguration = JSON.parse(readFileSync(configurationPath, "utf-8"));
  const configurationUpdates = await request.json();
  const mergedConfiguration = { ...existingConfiguration, ...configurationUpdates };
  writeFileSync(configurationPath, JSON.stringify(mergedConfiguration, null, 2), "utf-8");
  return NextResponse.json({ succeeded: true, configuration: mergedConfiguration });
}
