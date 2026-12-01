export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

export const UTM_STORAGE_KEY = "hexakode_yearend_utm_v1";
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
 * Reads UTM params from URL search string, persists to sessionStorage when present,
 * or falls back to previously stored session UTMs.
 */
export function captureAndLoadSessionUtm(
  search: string,
  storage?: Pick<Storage, "getItem" | "setItem"> | null
): UtmParams {
  const fromUrl: UtmParams = {};
  try {
    const params = new URLSearchParams(search);
    for (const key of UTM_KEYS) {
      const cleaned = sanitizeUtmValue(params.get(key));
      if (cleaned.length > 0) {
        fromUrl[key] = cleaned;
      }
    }
  } catch {
    // Ignore malformed search string
  }

  if (Object.keys(fromUrl).length > 0) {
    try {
      storage?.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl));
    } catch {
      // Ignore storage access errors
    }
    return fromUrl;
  }

  try {
    const saved = storage?.getItem(UTM_STORAGE_KEY);
    if (saved) {
      return sanitizeUtmParams(JSON.parse(saved));
    }
  } catch {
    // Ignore storage/parse errors
  }

  return {};
}

/**
 * Formats UTM params into "[Source] key=val; key=val" or null if empty.
 */
export function formatSourceLine(utms: UtmParams): string | null {
  const parts: string[] = [];
  for (const key of UTM_KEYS) {
    const val = utms[key];
    if (val) parts.push(`${key}=${val}`);
  }
  return parts.length > 0 ? `[Source] ${parts.join("; ")}` : null;
}

/**
 * Appends the [Source] line as the final line of note while guaranteeing combined length <= maxLen.
 * Truncates user note text if needed, never the [Source] line.
 */
export function appendSourceLineToNote(
  note: string | null | undefined,
  utms: UtmParams,
  maxLen: number = 2000
): string | null {
  const cleanNote = typeof note === "string" ? note.trim() : "";
  const sourceLine = formatSourceLine(sanitizeUtmParams(utms));

  if (!sourceLine) {
    return cleanNote.length > 0 ? cleanNote.slice(0, maxLen) : null;
  }

  if (cleanNote.length === 0) {
    return sourceLine.slice(0, maxLen);
  }

  const maxNoteLen = Math.max(0, maxLen - sourceLine.length - 1);
  const truncatedNote = cleanNote.slice(0, maxNoteLen).trimEnd();
  return truncatedNote.length > 0 ? `${truncatedNote}\n${sourceLine}` : sourceLine.slice(0, maxLen);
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

/**
 * Builds a link to /year-end-offer preserving any active UTM query parameters.
 */
export function buildOfferHref(basePath: string = "/year-end-offer"): string {
  if (typeof window === "undefined") return basePath;
  try {
    const current = new URLSearchParams(window.location.search);
    const out = new URLSearchParams();
    for (const key of UTM_KEYS) {
      const val = current.get(key);
      if (val) out.set(key, val);
    }
    const qs = out.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  } catch {
    return basePath;
  }
}
