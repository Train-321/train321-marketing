// Christmas / New Year look for the homepage and the California RBS page, when
// the link asks for it with ?event=…. The homepage ("/") also shows the
// Christmas look without it while HOME_CHRISTMAS_ENABLED (below) is on, and
// /enrollment and /california-rbs do the same with their own switches.
//   ?event=christmas  (also xmas, holiday, holidays)  → Christmas look
//   ?event=newyear    (also new-year, new_year, nye)  → New Year look
// Anything else (e.g. ?event=off) = the page exactly as it is without a theme.
// Look only:
// no promo code, prices and checkout are untouched.

export type RbsHoliday = "christmas" | "newyear";

/**
 * The homepage holiday bar's promo code. Shown (with "Apply code") only while
 * this code is active and in date in LMS → Promo Codes; otherwise the bar is
 * greeting-only. The California RBS page uses its own code (RBS20).
 */
export const HOME_HOLIDAY_PROMO = "HOLIDAY20";

/**
 * Master switch for the Christmas look on the plain homepage ("/", no
 * ?event=). Set to false to turn it off; the ?event= links keep working.
 */
export const HOME_CHRISTMAS_ENABLED = true;

/** The same switch for the email checkout page (/enrollment). */
export const ENROLLMENT_CHRISTMAS_ENABLED = true;

/** The same switch for the California RBS ad page (/california-rbs). */
export const RBS_CHRISTMAS_ENABLED = true;

/** End of Christmas Day in California (PST, UTC−8): every page's look switches itself off. */
export const CHRISTMAS_ENDS_AT = "2026-12-26T08:00:00Z";

const christmasIf = (enabled: boolean, now: number): RbsHoliday | null =>
  enabled && now < Date.parse(CHRISTMAS_ENDS_AT) ? "christmas" : null;

/** The look "/" shows when the link has no ?event= at all; null = none. */
export function homeDefaultHoliday(now = Date.now()): RbsHoliday | null {
  return christmasIf(HOME_CHRISTMAS_ENABLED, now);
}

/** The look /enrollment shows when the link has no ?event= at all; null = none. */
export function enrollmentDefaultHoliday(now = Date.now()): RbsHoliday | null {
  return christmasIf(ENROLLMENT_CHRISTMAS_ENABLED, now);
}

/** The look /california-rbs shows when the link has no ?event= at all; null = none. */
export function rbsDefaultHoliday(now = Date.now()): RbsHoliday | null {
  return christmasIf(RBS_CHRISTMAS_ENABLED, now);
}

/** A live promo as a bar shows it: { code, offer: "20% off", rest: " every course" }. */
export type LmsPromo = { code: string; offer: string; rest: string };

/** The LMS's promo in that shape; null when it takes nothing off. */
export function toLmsPromo(
  p: { code: string; description: string; discountType: "percentage" | "fixed"; discount: number } | null | undefined
): LmsPromo | null {
  if (!p || !(Number(p.discount) > 0)) return null;
  const offer = p.discountType === "fixed" ? `$${p.discount} off` : `${p.discount}% off`;
  const desc = (p.description || "").trim();
  const rest = desc && desc.toLowerCase().startsWith(offer.toLowerCase()) ? desc.slice(offer.length) : " every course";
  return { code: p.code, offer, rest };
}

const ALIASES: Record<string, RbsHoliday> = {
  christmas: "christmas",
  xmas: "christmas",
  holiday: "christmas",
  holidays: "christmas",
  newyear: "newyear",
  "new-year": "newyear",
  new_year: "newyear",
  nye: "newyear"
};

export function holidayFromParam(raw: string | undefined | null): RbsHoliday | null {
  const key = String(raw || "").trim().toLowerCase();
  return ALIASES[key] ?? null;
}

/**
 * The year the New Year look celebrates: next January's year — or this year's
 * while it's still January (so early January still says "Happy New Year").
 */
export function newYearFor(now = new Date()): number {
  return now.getUTCMonth() === 0 ? now.getUTCFullYear() : now.getUTCFullYear() + 1;
}

/**
 * When the countdown ends: midnight in California (Pacific Standard Time,
 * UTC−8) on Christmas Day or on New Year's Day.
 */
export function holidayTarget(kind: RbsHoliday, now = new Date()): number {
  if (kind === "newyear") return Date.UTC(newYearFor(now), 0, 1, 8);
  return Date.UTC(now.getUTCFullYear(), 11, 25, 8);
}
