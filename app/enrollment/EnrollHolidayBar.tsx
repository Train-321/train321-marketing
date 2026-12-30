"use client";

// Christmas / New Year bar for /enrollment: the homepage's offer bar;
// "Apply code" hands the code to the checkout below (ENROLL_PROMO_EVENT),
// which has it validated by the LMS like a typed one. Nothing is applied
// until the buyer clicks.

import { LandingChristmasBar } from "@/components/holiday/ChristmasNight";
import { LandingNewYearBar } from "@/components/newyear/NewYearBar";
import type { RbsHoliday } from "@/components/holiday/holiday";
import { ENROLL_PROMO_EVENT, ENROLL_PROMO_STATE_EVENT } from "./promoEvent";

const CHECKOUT_ID = "v10-checkout";
const DISMISS_KEY = "t321.enrollment.holiday.dismissed";
const CTA = "Complete my enrollment";

export default function EnrollHolidayBar({ kind, canApply }: { kind: RbsHoliday; canApply: boolean }) {
  const Bar = kind === "christmas" ? LandingChristmasBar : LandingNewYearBar;
  return <Bar canApply={canApply} promoEvent={ENROLL_PROMO_EVENT} promoStateEvent={ENROLL_PROMO_STATE_EVENT} targetId={CHECKOUT_ID} ctaLabel={CTA} dismissKey={DISMISS_KEY} />;
}
