// An ad can promise a price the main site does not show to everyone (e.g. a
// Google ad for the California RBS course at $13.99). The ad link carries the
// LMS promo code as ?promo=CODE; the course page checks it against the LMS,
// shows the resulting price, and — if the visitor enrols in that same course —
// the Enroll button applies the code to the cart so the checkout charges what
// the ad said.
//
// The code is remembered per browser tab (sessionStorage) and only for the
// course whose page the visitor landed on: it never follows them onto other
// courses. The LMS still decides whether the code is valid; nothing here can
// invent a discount.

const KEY = "t321.ad.promo.v1";
const CODE_RE = /^[A-Za-z0-9_-]{2,32}$/;

type Stored = { code: string; courseId: number };

/** The ?promo= value on the current URL, if it looks like a promo code. */
export function readUrlPromo(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const code = new URLSearchParams(window.location.search).get("promo")?.trim() || "";
    return CODE_RE.test(code) ? code : null;
  } catch {
    return null;
  }
}

/** Remember a code the LMS has just confirmed for this course. */
export function rememberAdPromo(code: string, courseId: number) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ code, courseId } satisfies Stored));
  } catch {
    /* storage unavailable: the price still shows, the code is typed by hand */
  }
}

/** The remembered code for this course, or null. */
export function adPromoFor(courseId: number): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Stored>;
    return p.courseId === courseId && typeof p.code === "string" && CODE_RE.test(p.code)
      ? p.code
      : null;
  } catch {
    return null;
  }
}
