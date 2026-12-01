const APPLE_TRADEMARK_TERMS: Array<[RegExp, string]> = [
  [/\biOS\b/gi, "iOS"],
  [/\biPadOS\b/gi, "iPadOS"],
  [/\bmacOS\b/gi, "macOS"],
  [/\bwatchOS\b/gi, "watchOS"],
  [/\btvOS\b/gi, "tvOS"],
  [/\bvisionOS\b/gi, "visionOS"],
  [/\biPhone\b/gi, "iPhone"],
  [/\biPad\b/gi, "iPad"],
  [/\biMac\b/gi, "iMac"],
  [/\bMacBook\b/gi, "MacBook"],
  [/\bAirPods\b/gi, "AirPods"],
  [/\bSwiftUI\b/gi, "SwiftUI"],
  [/\bSwiftData\b/gi, "SwiftData"],
  [/\bCloudKit\b/gi, "CloudKit"],
  [/\bVoiceOver\b/gi, "VoiceOver"],
  [/\bTestFlight\b/gi, "TestFlight"],
  [/\bARKit\b/gi, "ARKit"],
  [/\bHomeKit\b/gi, "HomeKit"],
  [/\bCore Data\b/gi, "Core Data"],
  [/\bXcode\b/gi, "Xcode"],
];

/*
 * Converts text to uppercase while restoring mixed-case Apple platform
 * trademarks listed in APPLE_TRADEMARK_TERMS (for example, "iOS APPLICATION").
 * Trademarks absent from APPLE_TRADEMARK_TERMS are converted to uppercase.
 */
export function formatUppercasePreservingTrademarks(text: string): string {
  let formattedText = text.toUpperCase();
  for (const [pattern, canonicalForm] of APPLE_TRADEMARK_TERMS) {
    formattedText = formattedText.replace(pattern, canonicalForm);
  }
  return formattedText;
}
