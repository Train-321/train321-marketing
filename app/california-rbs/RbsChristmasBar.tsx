"use client";

// The homepage's red Christmas offer bar on the California RBS page. "Apply
// code" uses the checkout's existing listener (RBS_PROMO_EVENT), so the code
// replaces the page's automatic one only when the buyer clicks.

import { LandingChristmasBar } from "@/components/holiday/ChristmasNight";
import { RBS_PROMO_EVENT, RBS_PROMO_STATE_EVENT } from "./RbsFallBar";

export default function RbsChristmasBar({ canApply }: { canApply: boolean }) {
  return (
    <LandingChristmasBar
      canApply={canApply}
      promoEvent={RBS_PROMO_EVENT}
      promoStateEvent={RBS_PROMO_STATE_EVENT}
      targetId="rbs-checkout"
      ctaLabel="Get certified"
      dismissKey="t321.ca-rbs.holiday.dismissed"
    />
  );
}
