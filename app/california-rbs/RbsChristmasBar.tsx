"use client";

// The homepage's Christmas / New Year bar on the California RBS page, showing the
// code this page's checkout applies by itself on arrival (HOLIDAY20 while it's
// live in the LMS, else RBS1399, or the link's ?promo=) as already applied. If the buyer removes it in the checkout,
// "Apply code" puts it back (RBS_PROMO_EVENT). With no such code it's a
// greeting, so the page never shows a second offer next to its own.

import { LandingChristmasBar } from "@/components/holiday/ChristmasNight";
import type { LmsPromo } from "@/components/holiday/HolidayKit";
import type { RbsHoliday } from "@/components/holiday/holiday";
import { LandingNewYearBar } from "@/components/newyear/NewYearBar";
import { RBS_PROMO_EVENT, RBS_PROMO_STATE_EVENT } from "./RbsFallBar";

export default function RbsChristmasBar({ kind, promo }: { kind: RbsHoliday; promo: LmsPromo | null }) {
  const Bar = kind === "christmas" ? LandingChristmasBar : LandingNewYearBar;
  return (
    <Bar
      canApply={false}
      arrival={promo}
      promoEvent={RBS_PROMO_EVENT}
      promoStateEvent={RBS_PROMO_STATE_EVENT}
      targetId="rbs-checkout"
      ctaLabel="Get certified"
      dismissKey="t321.ca-rbs.holiday.dismissed"
    />
  );
}
