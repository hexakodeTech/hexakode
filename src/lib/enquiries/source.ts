// Kept after removing the December 2026 year-end offer so historical
// enquiries' appended "[Source] ..." line remains readable as a chip
// in the admin panel.
export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

const UTM_MAX_LEN = 64;

/**
 * Sanitizes a single UTM value: letters, numbers, -, _, ., +, and spaces only; max 64 chars.
 */
export function sanitizeUtmValue(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[^a-zA-Z0-9\-_.+ ]/g, "")
    .trim()
    .slice(0, UTM_MAX_LEN);
}

/**
 * Extracts and sanitizes only the 5 allowed UTM keys; ignores unknown keys.
 */
export function sanitizeUtmParams(input: unknown): UtmParams {
  if (!input || typeof input !== "object") return {};
  const record = input as Record<string, unknown>;
  const out: UtmParams = {};

  for (const key of UTM_KEYS) {
    const cleaned = sanitizeUtmValue(record[key]);
    if (cleaned.length > 0) {
      out[key] = cleaned;
    }
  }

  return out;
}

/**
 * Parses a "[Source] ..." final line from an enquiry message.
 */
export function parseSourceLineFromNote(message: string): {
  sourceLine: string | null;
  utms: UtmParams;
} {
  if (typeof message !== "string" || !message.trim()) {
    return { sourceLine: null, utms: {} };
  }

  const lines = message.split(/\r?\n/);
  const lastLine = lines[lines.length - 1]?.trim() ?? "";
  if (!lastLine.startsWith("[Source] ")) {
    return { sourceLine: null, utms: {} };
  }

  const rawPairs = lastLine.slice("[Source] ".length).split("; ");
  const rawObj: Record<string, string> = {};
  for (const pair of rawPairs) {
    const eq = pair.indexOf("=");
    if (eq > 0) {
      rawObj[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
    }
  }

  const utms = sanitizeUtmParams(rawObj);
  return Object.keys(utms).length > 0
    ? { sourceLine: lastLine, utms }
    : { sourceLine: null, utms: {} };
}
