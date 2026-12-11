export type SanitizeUrlOptions = {
  allowMailto?: boolean;
  allowRelative?: boolean;
  allowHash?: boolean;
};

/**
 * Validates that a URL uses an explicit safe protocol (`https:`, `http:`, optional `mailto:`),
 * a safe relative path (`/foo` but not protocol-relative `//foo`), or an in-page hash (`#section`).
 * Rejects `javascript:`, `data:`, `vbscript:`, and malformed schemes.
 */
export function sanitizeUrl(
  raw?: string | null,
  options: SanitizeUrlOptions = {},
): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  const { allowMailto = true, allowRelative = true, allowHash = true } = options;

  // Reject control characters that can confuse URL parsers
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return undefined;

  if (allowHash && trimmed.startsWith("#")) {
    return trimmed;
  }

  if (allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return trimmed;
    }
    if (allowMailto && parsed.protocol === "mailto:") {
      return trimmed;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

const SAFE_IMAGE_PATH_RE = /^(?:uploads\/)?[a-zA-Z0-9][a-zA-Z0-9._-]*\.(?:jpe?g|png|webp|avif)$/i;

/**
 * Validates a local public backdrop image path (either root `public/<name>` or `public/uploads/<name>`).
 * Prevents CSS url() breakout and path traversal (`..`).
 */
export function sanitizeImageFilename(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes("..")) return undefined;
  return SAFE_IMAGE_PATH_RE.test(trimmed) ? trimmed : undefined;
}

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

export function isValidHexColor(raw: unknown): raw is string {
  return typeof raw === "string" && HEX_COLOR_RE.test(raw.trim());
}
