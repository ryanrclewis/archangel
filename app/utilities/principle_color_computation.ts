import type React from "react";

export function computeTextHash(text: string): number {
  let hashAccumulator = 0;
  for (let characterIndex = 0; characterIndex < text.length; characterIndex += 1) {
    hashAccumulator = (hashAccumulator << 5) - hashAccumulator + text.charCodeAt(characterIndex);
    hashAccumulator |= 0;
  }
  return Math.abs(hashAccumulator);
}

type RgbColor = { red: number; green: number; blue: number };
type HslColor = { hue: number; saturation: number; lightness: number };

/*
 * Reference surfaces against which foreground contrast ratios are verified:
 * Light color scheme: --paper (#f7f4ec), --white (#ffffff), --paper-warm (#d9cfae).
 * Dark color scheme: --paper (#171817), --paper-warm (#2b2a25), card hover (#2f302f).
 */
const LIGHT_PAPER_SURFACE: RgbColor = { red: 247, green: 244, blue: 236 };
const LIGHT_WHITE_SURFACE: RgbColor = { red: 255, green: 255, blue: 255 };
const LIGHT_WARM_SURFACE: RgbColor = { red: 217, green: 207, blue: 174 };
const LIGHT_REFERENCE_SURFACES: RgbColor[] = [
  LIGHT_PAPER_SURFACE,
  LIGHT_WHITE_SURFACE,
  LIGHT_WARM_SURFACE,
];

const DARK_PAPER_SURFACE: RgbColor = { red: 23, green: 24, blue: 23 };
const DARK_WARM_SURFACE: RgbColor = { red: 43, green: 42, blue: 37 };
const DARK_HOVER_SURFACE: RgbColor = { red: 47, green: 48, blue: 47 };
const DARK_REFERENCE_SURFACES: RgbColor[] = [
  DARK_PAPER_SURFACE,
  DARK_WARM_SURFACE,
  DARK_HOVER_SURFACE,
];

/*
 * Target contrast floors above the WCAG 2.1 Level AA normal-text threshold (4.5:1).
 * If a user modifies surface custom properties in global_styles.css without updating
 * these reference constants, actual rendered contrast ratios can diverge from these targets.
 */
const MINIMUM_LIGHT_CONTRAST_RATIO = 5.2;
const MINIMUM_DARK_CONTRAST_RATIO = 5.5;

function clampNumber(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function parseHexadecimalColor(hexadecimalString: string): RgbColor | null {
  const normalizedString = hexadecimalString.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(normalizedString)) {
    return null;
  }
  const integerValue = Number.parseInt(normalizedString, 16);
  if (normalizedString.length === 3) {
    const redNibble = (integerValue >> 8) & 0xf;
    const greenNibble = (integerValue >> 4) & 0xf;
    const blueNibble = integerValue & 0xf;
    return {
      red: redNibble * 17,
      green: greenNibble * 17,
      blue: blueNibble * 17,
    };
  }
  return {
    red: (integerValue >> 16) & 255,
    green: (integerValue >> 8) & 255,
    blue: integerValue & 255,
  };
}

function linearizeSrgbChannel(channelByte: number): number {
  const normalizedChannel = channelByte / 255;
  return normalizedChannel <= 0.03928
    ? normalizedChannel / 12.92
    : ((normalizedChannel + 0.055) / 1.055) ** 2.4;
}

function computeRelativeLuminance({ red, green, blue }: RgbColor): number {
  return (
    0.2126 * linearizeSrgbChannel(red) +
    0.7152 * linearizeSrgbChannel(green) +
    0.0722 * linearizeSrgbChannel(blue)
  );
}

function computeContrastRatio(firstColor: RgbColor, secondColor: RgbColor): number {
  const firstLuminance = computeRelativeLuminance(firstColor);
  const secondLuminance = computeRelativeLuminance(secondColor);
  const lighterLuminance = Math.max(firstLuminance, secondLuminance);
  const darkerLuminance = Math.min(firstLuminance, secondLuminance);
  return (lighterLuminance + 0.05) / (darkerLuminance + 0.05);
}

function compositeTranslucentColor(
  foregroundColor: RgbColor,
  alpha: number,
  backgroundColor: RgbColor,
): RgbColor {
  return {
    red: Math.round(foregroundColor.red * alpha + backgroundColor.red * (1 - alpha)),
    green: Math.round(foregroundColor.green * alpha + backgroundColor.green * (1 - alpha)),
    blue: Math.round(foregroundColor.blue * alpha + backgroundColor.blue * (1 - alpha)),
  };
}

function convertRgbToHsl({ red, green, blue }: RgbColor): HslColor {
  const normalizedRed = red / 255;
  const normalizedGreen = green / 255;
  const normalizedBlue = blue / 255;
  const maximumChannel = Math.max(normalizedRed, normalizedGreen, normalizedBlue);
  const minimumChannel = Math.min(normalizedRed, normalizedGreen, normalizedBlue);
  const lightness = (maximumChannel + minimumChannel) / 2;
  let hue = 0;
  let saturation = 0;

  if (maximumChannel !== minimumChannel) {
    const chroma = maximumChannel - minimumChannel;
    saturation =
      lightness > 0.5
        ? chroma / (2 - maximumChannel - minimumChannel)
        : chroma / (maximumChannel + minimumChannel);
    switch (maximumChannel) {
      case normalizedRed:
        hue = (normalizedGreen - normalizedBlue) / chroma + (normalizedGreen < normalizedBlue ? 6 : 0);
        break;
      case normalizedGreen:
        hue = (normalizedBlue - normalizedRed) / chroma + 2;
        break;
      default:
        hue = (normalizedRed - normalizedGreen) / chroma + 4;
    }
    hue /= 6;
  }

  return { hue, saturation, lightness };
}

function convertHslToRgb(hue: number, saturation: number, lightness: number): RgbColor {
  if (saturation === 0) {
    const achromaticByte = Math.round(lightness * 255);
    return { red: achromaticByte, green: achromaticByte, blue: achromaticByte };
  }

  const convertHueComponentToRgb = (
    lowerBound: number,
    upperBound: number,
    shiftedHue: number,
  ): number => {
    let wrappedHue = shiftedHue;
    if (wrappedHue < 0) wrappedHue += 1;
    if (wrappedHue > 1) wrappedHue -= 1;
    if (wrappedHue < 1 / 6) return lowerBound + (upperBound - lowerBound) * 6 * wrappedHue;
    if (wrappedHue < 1 / 2) return upperBound;
    if (wrappedHue < 2 / 3) return lowerBound + (upperBound - lowerBound) * (2 / 3 - wrappedHue) * 6;
    return lowerBound;
  };

  const upperBound =
    lightness < 0.5
      ? lightness * (1 + saturation)
      : lightness + saturation - lightness * saturation;
  const lowerBound = 2 * lightness - upperBound;

  return {
    red: Math.round(convertHueComponentToRgb(lowerBound, upperBound, hue + 1 / 3) * 255),
    green: Math.round(convertHueComponentToRgb(lowerBound, upperBound, hue) * 255),
    blue: Math.round(convertHueComponentToRgb(lowerBound, upperBound, hue - 1 / 3) * 255),
  };
}

function resolveBaseHslColor(text: string, explicitHexadecimalColor?: string): HslColor {
  const parsedColor = explicitHexadecimalColor
    ? parseHexadecimalColor(explicitHexadecimalColor)
    : null;
  if (parsedColor) {
    const hslColor = convertRgbToHsl(parsedColor);
    if (hslColor.saturation < 0.06 && hslColor.lightness > 0.85) {
      return {
        hue: (computeTextHash(text) % 360) / 360,
        saturation: 0.48,
        lightness: 0.36,
      };
    }
    return hslColor;
  }
  return {
    hue: (computeTextHash(text) % 360) / 360,
    saturation: 0.58,
    lightness: 0.34,
  };
}

function resolveReadableForegroundColor(
  hue: number,
  saturation: number,
  initialLightness: number,
  backgroundSurfaces: RgbColor[],
  minimumContrastRatio: number,
  adjustmentDirection: "darken" | "lighten",
): RgbColor {
  const lightnessIncrement = adjustmentDirection === "darken" ? -0.015 : 0.015;
  let currentLightness = initialLightness;
  let candidateColor = convertHslToRgb(hue, saturation, currentLightness);

  for (let iteration = 0; iteration < 80; iteration += 1) {
    candidateColor = convertHslToRgb(hue, saturation, clampNumber(currentLightness, 0.04, 0.96));
    const lowestContrastRatio = Math.min(
      ...backgroundSurfaces.map((surface) => computeContrastRatio(candidateColor, surface)),
    );
    if (lowestContrastRatio >= minimumContrastRatio) {
      return candidateColor;
    }
    currentLightness += lightnessIncrement;
    if (currentLightness <= 0.04 || currentLightness >= 0.96) {
      break;
    }
  }

  return candidateColor;
}

function formatRgbString({ red, green, blue }: RgbColor): string {
  return `rgb(${red} ${green} ${blue})`;
}

function formatRgbaString({ red, green, blue }: RgbColor, alpha: number): string {
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

const WHITE_FOREGROUND: RgbColor = { red: 255, green: 255, blue: 255 };
const NEAR_BLACK_FOREGROUND: RgbColor = { red: 17, green: 17, blue: 17 };

function selectContrastingFillForeground(backgroundColor: RgbColor): string {
  return computeContrastRatio(WHITE_FOREGROUND, backgroundColor) >=
    computeContrastRatio(NEAR_BLACK_FOREGROUND, backgroundColor)
    ? "#ffffff"
    : "#111111";
}

export function computePrincipleThemePalette(text: string, explicitHexadecimalColor?: string) {
  const { hue, saturation, lightness } = resolveBaseHslColor(text, explicitHexadecimalColor);
  const isLowSaturation = saturation < 0.1;

  const lightSaturation = isLowSaturation ? saturation : clampNumber(saturation, 0.36, 0.78);
  const lightTintColor = convertHslToRgb(hue, lightSaturation, clampNumber(lightness, 0.34, 0.48));
  const lightBorderColor = convertHslToRgb(hue, lightSaturation, clampNumber(lightness, 0.28, 0.42));
  const lightBackgroundAlpha = 0.13;
  const lightBorderAlpha = 0.4;
  const lightBadgeSurfaces = LIGHT_REFERENCE_SURFACES.map((surface) =>
    compositeTranslucentColor(lightTintColor, lightBackgroundAlpha, surface),
  );
  const lightBadgeForeground = resolveReadableForegroundColor(
    hue,
    isLowSaturation ? saturation : clampNumber(saturation, 0.42, 0.82),
    clampNumber(lightness, 0.24, 0.4),
    lightBadgeSurfaces,
    MINIMUM_LIGHT_CONTRAST_RATIO,
    "darken",
  );

  const darkSaturation = isLowSaturation ? saturation : clampNumber(saturation * 1.05, 0.42, 0.78);
  const darkTintColor = convertHslToRgb(
    hue,
    darkSaturation,
    clampNumber(lightness + 0.22, 0.56, 0.68),
  );
  const darkBorderColor = convertHslToRgb(
    hue,
    darkSaturation,
    clampNumber(lightness + 0.26, 0.6, 0.74),
  );
  const darkBackgroundAlpha = 0.2;
  const darkBorderAlpha = 0.46;
  const darkBadgeSurfaces = DARK_REFERENCE_SURFACES.map((surface) =>
    compositeTranslucentColor(darkTintColor, darkBackgroundAlpha, surface),
  );
  const darkBadgeForeground = resolveReadableForegroundColor(
    hue,
    isLowSaturation ? saturation : clampNumber(saturation * 1.05, 0.46, 0.84),
    clampNumber(lightness + 0.34, 0.72, 0.82),
    darkBadgeSurfaces,
    MINIMUM_DARK_CONTRAST_RATIO,
    "lighten",
  );

  const lightStandaloneText = resolveReadableForegroundColor(
    hue,
    isLowSaturation ? saturation : clampNumber(saturation, 0.42, 0.82),
    clampNumber(lightness, 0.26, 0.42),
    LIGHT_REFERENCE_SURFACES,
    MINIMUM_LIGHT_CONTRAST_RATIO,
    "darken",
  );
  const darkStandaloneText = resolveReadableForegroundColor(
    hue,
    isLowSaturation ? saturation : clampNumber(saturation * 1.05, 0.46, 0.84),
    clampNumber(lightness + 0.34, 0.7, 0.82),
    DARK_REFERENCE_SURFACES,
    MINIMUM_DARK_CONTRAST_RATIO,
    "lighten",
  );

  return {
    light: {
      badgeForeground: formatRgbString(lightBadgeForeground),
      badgeBackground: formatRgbaString(lightTintColor, lightBackgroundAlpha),
      badgeBorder: formatRgbaString(lightBorderColor, lightBorderAlpha),
      textForeground: formatRgbString(lightStandaloneText),
      contrastingTextForeground: selectContrastingFillForeground(lightStandaloneText),
    },
    dark: {
      badgeForeground: formatRgbString(darkBadgeForeground),
      badgeBackground: formatRgbaString(darkTintColor, darkBackgroundAlpha),
      badgeBorder: formatRgbaString(darkBorderColor, darkBorderAlpha),
      textForeground: formatRgbString(darkStandaloneText),
      contrastingTextForeground: selectContrastingFillForeground(darkStandaloneText),
    },
  };
}

export function computePrincipleForegroundColor(
  text: string,
  explicitHexadecimalColor?: string,
): string {
  return computePrincipleThemePalette(text, explicitHexadecimalColor).light.textForeground;
}

export function computePrincipleBadgeVariables(
  text: string,
  explicitHexadecimalColor?: string,
): React.CSSProperties {
  const palette = computePrincipleThemePalette(text, explicitHexadecimalColor);
  return {
    "--badge-foreground-light": palette.light.badgeForeground,
    "--badge-background-light": palette.light.badgeBackground,
    "--badge-border-light": palette.light.badgeBorder,
    "--badge-foreground-dark": palette.dark.badgeForeground,
    "--badge-background-dark": palette.dark.badgeBackground,
    "--badge-border-dark": palette.dark.badgeBorder,
  } as React.CSSProperties;
}

export function computePhraseAccentVariables(
  text: string,
  explicitHexadecimalColor?: string,
): React.CSSProperties {
  const palette = computePrincipleThemePalette(text, explicitHexadecimalColor);
  return {
    "--phrase-foreground-light": palette.light.textForeground,
    "--phrase-foreground-dark": palette.dark.textForeground,
  } as React.CSSProperties;
}

export function computePrincipleHoverVariables(
  text: string,
  explicitHexadecimalColor?: string,
): React.CSSProperties {
  const palette = computePrincipleThemePalette(text, explicitHexadecimalColor);
  return {
    "--principle-hover-color-light": palette.light.textForeground,
    "--principle-hover-color-dark": palette.dark.textForeground,
    "--principle-hover-contrast-light": palette.light.contrastingTextForeground,
    "--principle-hover-contrast-dark": palette.dark.contrastingTextForeground,
  } as React.CSSProperties;
}
