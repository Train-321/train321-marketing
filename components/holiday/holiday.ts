// Christmas / New Year look for the homepage, /enrollment and /california-rbs,
// when the link asks for it with ?event=…. Without it each page shows the look
// that's in season — Christmas until CHRISTMAS_ENDS_AT, then New Year until
// NEW_YEAR_ENDS_AT — while its own switch below is on.
//   ?event=christmas  (also xmas, holiday, holidays)  → Christmas look
//   ?event=newyear    (also new-year, new_year, nye)  → New Year look
// Anything else (e.g. ?event=off) = the page exactly as it is without a theme.
// Look only:
// no promo code, prices and checkout are untouched.

export type RbsHoliday = "christmas" | "newyear";

/**
 * The homepage holiday bar's promo code. Shown (with "Apply code") only while
 * this code is active and in date in LMS → Promo Codes; otherwise the bar is
 * greeting-only. The California RBS page applies it by itself with either look,
 * and its own code (RBS1399) when it isn't active.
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

/** The same three switches for the New Year look, which follows Christmas. */
export const HOME_NEW_YEAR_ENABLED = true;
export const ENROLLMENT_NEW_YEAR_ENABLED = true;
export const RBS_NEW_YEAR_ENABLED = true;

/** End of New Year's weekend (Sunday, January 3) in California: every page's look switches itself off. */
export const NEW_YEAR_ENDS_AT = "2027-01-04T08:00:00Z";

function inSeason(christmas: boolean, newYear: boolean, now: number): RbsHoliday | null {
  if (now < Date.parse(CHRISTMAS_ENDS_AT)) return christmas ? "christmas" : null;
  return newYear && now < Date.parse(NEW_YEAR_ENDS_AT) ? "newyear" : null;
}

/** The look "/" shows when the link has no ?event= at all; null = none. */
export function homeDefaultHoliday(now = Date.now()): RbsHoliday | null {
  return inSeason(HOME_CHRISTMAS_ENABLED, HOME_NEW_YEAR_ENABLED, now);
}

/** The look /enrollment shows when the link has no ?event= at all; null = none. */
export function enrollmentDefaultHoliday(now = Date.now()): RbsHoliday | null {
  return inSeason(ENROLLMENT_CHRISTMAS_ENABLED, ENROLLMENT_NEW_YEAR_ENABLED, now);
}

/** The look /california-rbs shows when the link has no ?event= at all; null = none. */
export function rbsDefaultHoliday(now = Date.now()): RbsHoliday | null {
  return inSeason(RBS_CHRISTMAS_ENABLED, RBS_NEW_YEAR_ENABLED, now);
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
