export interface ArriveEnvironment {
  win: Window & typeof globalThis;
  doc: Document;
}

function revealElement(el: Element): void {
  el.classList.add("is-in");
}

function revealWithAncestors(el: Element, root: HTMLElement): void {
  let current: Element | null = el.closest("[data-arrive]");
  while (current && root.contains(current)) {
    revealElement(current);
    current = current.parentElement
      ? current.parentElement.closest("[data-arrive]")
      : null;
  }
}

function isInOrAboveViewport(el: Element, viewportHeight: number): boolean {
  const rect = el.getBoundingClientRect();
  return rect.top < viewportHeight;
}

function isCurrentlyOnScreen(el: Element, viewportHeight: number): boolean {
  const rect = el.getBoundingClientRect();
  return rect.top < viewportHeight && rect.bottom > 0;
}

/**
 * Initializes progressive arrival transitions on #offer-root.
 * Returns a cleanup function, or a no-op if reduced motion is preferred or IO is unavailable.
 */
export function initOfferArrive(
  root: HTMLElement,
  env: ArriveEnvironment = { win: window, doc: document }
): () => void {
  const { win, doc } = env;

  if (typeof win.matchMedia !== "function") {
    return () => {};
  }

  const reducedMotionQuery = win.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotionQuery.matches || typeof win.IntersectionObserver === "undefined") {
    return () => {};
  }

  root.classList.add("offer-js");

  const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-arrive]"));
  const arrived = new Set<Element>();
  const viewportHeight = win.innerHeight || doc.documentElement.clientHeight || 900;

  const observer = new win.IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        revealElement(entry.target);
        arrived.add(entry.target);
        observer.unobserve(entry.target);
      }
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  for (const el of targets) {
    if (isInOrAboveViewport(el, viewportHeight)) {
      revealElement(el);
      arrived.add(el);
    } else {
      observer.observe(el);
    }
  }

  const handleFocusIn = (event: FocusEvent) => {
    const target = event.target as Element | null;
    if (target && typeof target.closest === "function") {
      revealWithAncestors(target, root);
    }
  };
  root.addEventListener("focusin", handleFocusIn);

  let hashTimer: number | undefined;
  const revealHashTarget = () => {
    const hash = win.location.hash;
    if (!hash || hash.length <= 1) return;
    const targetSection = doc.getElementById(hash.slice(1));
    if (!targetSection || !root.contains(targetSection)) return;

    if (hashTimer) win.clearTimeout(hashTimer);
    hashTimer = win.setTimeout(() => {
      if (targetSection.hasAttribute("data-arrive")) {
        revealElement(targetSection);
        arrived.add(targetSection);
      }
      const descendants = targetSection.querySelectorAll("[data-arrive]");
      descendants.forEach((desc) => {
        revealElement(desc);
        arrived.add(desc);
        observer.unobserve(desc);
      });
    }, 900);
  };
  win.addEventListener("hashchange", revealHashTarget);

  const safetyTimer = win.setTimeout(() => {
    const vh = win.innerHeight || doc.documentElement.clientHeight || 900;
    for (const el of targets) {
      if (isCurrentlyOnScreen(el, vh)) {
        revealElement(el);
        arrived.add(el);
        observer.unobserve(el);
      }
    }
  }, 5000);

  const handlePageShow = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    for (const el of arrived) {
      revealElement(el);
    }
    const vh = win.innerHeight || doc.documentElement.clientHeight || 900;
    for (const el of targets) {
      if (isInOrAboveViewport(el, vh)) {
        revealElement(el);
        arrived.add(el);
        observer.unobserve(el);
      }
    }
  };
  win.addEventListener("pageshow", handlePageShow);

  const handleMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
      root.classList.remove("offer-js");
      observer.disconnect();
    }
  };
  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", handleMotionChange);
  }

  return () => {
    observer.disconnect();
    root.removeEventListener("focusin", handleFocusIn);
    win.removeEventListener("hashchange", revealHashTarget);
    win.removeEventListener("pageshow", handlePageShow);
    if (hashTimer) win.clearTimeout(hashTimer);
    win.clearTimeout(safetyTimer);
    if (typeof reducedMotionQuery.removeEventListener === "function") {
      reducedMotionQuery.removeEventListener("change", handleMotionChange);
    }
  };
}
