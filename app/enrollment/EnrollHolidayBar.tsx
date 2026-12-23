"use client";

// Christmas / New Year bar for /enrollment. Christmas: the homepage's red offer
// bar; "Apply code" hands the code to the checkout below (ENROLL_PROMO_EVENT),
// which has it validated by the LMS like a typed one. Nothing is applied
// until the buyer clicks.

import { HolidayBar, scrollToId } from "@/components/holiday/HolidayKit";
import { LandingChristmasBar } from "@/components/holiday/ChristmasNight";
import type { RbsHoliday } from "@/components/holiday/holiday";
import { ENROLL_PROMO_EVENT, ENROLL_PROMO_STATE_EVENT } from "./promoEvent";

const CHECKOUT_ID = "v10-checkout";
const DISMISS_KEY = "t321.enrollment.holiday.dismissed";
const CTA = "Complete my enrollment";

export default function EnrollHolidayBar({ kind, year, canApply }: { kind: RbsHoliday; year: number; canApply: boolean }) {
  if (kind === "christmas") {
    return <LandingChristmasBar canApply={canApply} promoEvent={ENROLL_PROMO_EVENT} promoStateEvent={ENROLL_PROMO_STATE_EVENT} targetId={CHECKOUT_ID} ctaLabel={CTA} dismissKey={DISMISS_KEY} />;
  }
  return (
    <HolidayBar
      kind={kind}
      year={year}
      message={`Start ${year} certified.`}
      ctaLabel={CTA}
      onCta={() => scrollToId(CHECKOUT_ID)}
      dismissKey={DISMISS_KEY}
    />
  );
}
