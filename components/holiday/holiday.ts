// Christmas / New Year look for the homepage and the California RBS page —
// ONLY when the link asks for it with ?event=…; without it they never show it.
//   ?event=christmas  (also xmas, holiday, holidays)  → Christmas look
//   ?event=newyear    (also new-year, new_year, nye)  → New Year look
// Anything else, or no ?event=, = the page exactly as it is today. Look only:
// no promo code, prices and checkout are untouched.

export type RbsHoliday = "christmas" | "newyear";

/**
 * The homepage holiday bar's promo code. Shown (with "Apply code") only while
 * this code is active and in date in LMS → Promo Codes; otherwise the bar is
 * greeting-only. The California RBS page uses its own code (RBS20).
 */
export const HOME_HOLIDAY_PROMO = "HOLIDAY20";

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
