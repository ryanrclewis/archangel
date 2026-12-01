import { NextResponse } from "next/server";

const EDITABLE_PALETTE_VARIABLES = [
  "--paper",
  "--paper-warm",
  "--ink",
  "--muted",
  "--hairline",
  "--blue",
  "--blue-dark",
  "--red",
  "--green",
  "--amber",
  "--purple",
  "--white",
];

function convertHexadecimalToRgbTriplet(hexadecimalColor: string): string | null {
  const normalizedHexadecimal = hexadecimalColor.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(normalizedHexadecimal)) {
    return null;
  }
  const sixDigitHexadecimal =
    normalizedHexadecimal.length === 3
      ? normalizedHexadecimal
          .split("")
          .map((character) => character + character)
          .join("")
      : normalizedHexadecimal;
  const numericValue = Number.parseInt(sixDigitHexadecimal, 16);
  return `${(numericValue >> 16) & 255}, ${(numericValue >> 8) & 255}, ${numericValue & 255}`;
}

function parsePaletteVariables(stylesheetText: string): Record<string, string> {
  const extractedVariables: Record<string, string> = {};
  for (const variableName of EDITABLE_PALETTE_VARIABLES) {
    const declarationMatch = stylesheetText.match(
      new RegExp(`${variableName}:\\s*(#[0-9a-fA-F]{3,8}|[^;\\n]+)\\s*;`),
    );
    if (declarationMatch) {
      extractedVariables[variableName] = declarationMatch[1].trim();
    }
  }
  return extractedVariables;
}

export async function GET() {
  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const stylesheetText = readFileSync(join(process.cwd(), "app/global_styles.css"), "utf-8");
  return NextResponse.json(parsePaletteVariables(stylesheetText));
}

export async function POST(request: Request) {
  const { readFileSync, writeFileSync } = await import("fs");
  const { join } = await import("path");
  const stylesheetPath = join(process.cwd(), "app/global_styles.css");
  const variableUpdates: Record<string, string> = await request.json();
  let stylesheetText = readFileSync(stylesheetPath, "utf-8");

  for (const [variableName, variableValue] of Object.entries(variableUpdates)) {
    if (!EDITABLE_PALETTE_VARIABLES.includes(variableName)) continue;
    stylesheetText = stylesheetText.replace(
      new RegExp(`(${variableName}:\\s*)([^;\\n]+)(;)`),
      `$1${variableValue}$3`,
    );
  }

  /*
   * When the light-mode --paper token changes, synchronize the RGB channels of
   * translucent light-mode surface layers while preserving their declared alpha values.
   */
  if (typeof variableUpdates["--paper"] === "string") {
    const rgbTriplet = convertHexadecimalToRgbTriplet(variableUpdates["--paper"]);
    if (rgbTriplet) {
      for (const translucentVariable of [
        "--shell-background",
        "--header-background",
        "--backdrop-background",
      ]) {
        stylesheetText = stylesheetText.replace(
          new RegExp(
            `(${translucentVariable}:\\s*rgba\\()\\d+,\\s*\\d+,\\s*\\d+(,\\s*[0-9.]+\\)\\s*;)`,
          ),
          `$1${rgbTriplet}$2`,
        );
      }
    }
  }

  writeFileSync(stylesheetPath, stylesheetText, "utf-8");
  return NextResponse.json({ succeeded: true });
}
