import { NextResponse } from "next/server";

type StoredEditorialTheme = {
  identifier: string;
  name: string;
  backgroundImageFilename: string;
  enabledPhraseTexts: string[];
};

export async function GET() {
  const { readFileSync } = await import("fs");
  const { join } = await import("path");
  const themes: StoredEditorialTheme[] = JSON.parse(
    readFileSync(join(process.cwd(), "app/data/themes.json"), "utf-8"),
  );
  const configuration = JSON.parse(
    readFileSync(join(process.cwd(), "app/data/site_configuration.json"), "utf-8"),
  );
  return NextResponse.json({
    themes,
    activeThemeIdentifier: configuration.activeThemeIdentifier ?? null,
  });
}

export async function POST(request: Request) {
  const { readFileSync, writeFileSync } = await import("fs");
  const { join } = await import("path");
  const requestPayload = await request.json();

  const themesPath = join(process.cwd(), "app/data/themes.json");
  const configurationPath = join(process.cwd(), "app/data/site_configuration.json");

  if (requestPayload.operation === "apply") {
    const themes: StoredEditorialTheme[] = JSON.parse(readFileSync(themesPath, "utf-8"));
    const selectedTheme = themes.find(
      (candidateTheme) => candidateTheme.identifier === requestPayload.identifier,
    );
    if (!selectedTheme) {
      return NextResponse.json({ errorMessage: "Editorial theme not found." }, { status: 404 });
    }
    const configuration = JSON.parse(readFileSync(configurationPath, "utf-8"));
    writeFileSync(
      configurationPath,
      JSON.stringify(
        {
          ...configuration,
          activeThemeIdentifier: selectedTheme.identifier,
          backgroundImageFilename: selectedTheme.backgroundImageFilename,
        },
        null,
        2,
      ),
    );
    return NextResponse.json({ succeeded: true });
  }

  if (requestPayload.operation === "save") {
    const themes: StoredEditorialTheme[] = JSON.parse(readFileSync(themesPath, "utf-8"));
    const existingIndex = themes.findIndex(
      (candidateTheme) => candidateTheme.identifier === requestPayload.theme.identifier,
    );
    if (existingIndex >= 0) {
      themes[existingIndex] = requestPayload.theme;
    } else {
      themes.push(requestPayload.theme);
    }
    writeFileSync(themesPath, JSON.stringify(themes, null, 2));
    return NextResponse.json({ succeeded: true });
  }

  if (requestPayload.operation === "delete") {
    const themes: StoredEditorialTheme[] = JSON.parse(readFileSync(themesPath, "utf-8"));
    writeFileSync(
      themesPath,
      JSON.stringify(
        themes.filter((candidateTheme) => candidateTheme.identifier !== requestPayload.identifier),
        null,
        2,
      ),
    );
    return NextResponse.json({ succeeded: true });
  }

  return NextResponse.json({ errorMessage: "Unrecognized operation." }, { status: 400 });
}
