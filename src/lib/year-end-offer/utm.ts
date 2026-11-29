const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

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
