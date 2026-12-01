export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const POPUP_SESSION_KEY = "hexakode_yearend_2026_popup_session";
export const POPUP_DISMISSED_UNTIL_KEY = "hexakode_yearend_2026_popup_dismissed_until";
export const POPUP_CONVERTED_KEY = "hexakode_yearend_2026_popup_converted";
export const POPUP_DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

function safeGet(storage: StorageLike | null | undefined, key: string): string | null {
  if (!storage) return null;
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(storage: StorageLike | null | undefined, key: string, value: string): void {
  if (!storage) return;
  try {
    storage.setItem(key, value);
  } catch {
    // Ignore storage errors (e.g., private browsing / blocked storage)
  }
}

/**
 * Determines whether the Year-End Offer popup may be shown:
 * - Never again after clicking "See the offer" (converted)
 * - At most once per browser session
 * - Hidden for 7 days after "Maybe later" or close
 */
export function canShowOfferPopup(
  local: StorageLike | null | undefined,
  session: StorageLike | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (safeGet(local, POPUP_CONVERTED_KEY) === "1") return false;
  if (safeGet(session, POPUP_SESSION_KEY) === "1") return false;

  const dismissedUntilRaw = safeGet(local, POPUP_DISMISSED_UNTIL_KEY);
  if (dismissedUntilRaw) {
    const dismissedUntil = Number(dismissedUntilRaw);
    if (Number.isFinite(dismissedUntil) && nowMs < dismissedUntil) {
      return false;
    }
  }

  return true;
}

export function markPopupShownInSession(session: StorageLike | null | undefined): void {
  safeSet(session, POPUP_SESSION_KEY, "1");
}

export function markPopupDismissed(
  local: StorageLike | null | undefined,
  session: StorageLike | null | undefined,
  nowMs: number = Date.now()
): void {
  safeSet(session, POPUP_SESSION_KEY, "1");
  safeSet(local, POPUP_DISMISSED_UNTIL_KEY, String(nowMs + POPUP_DISMISS_DURATION_MS));
}

export function markPopupConverted(
  local: StorageLike | null | undefined,
  session: StorageLike | null | undefined
): void {
  safeSet(session, POPUP_SESSION_KEY, "1");
  safeSet(local, POPUP_CONVERTED_KEY, "1");
}
