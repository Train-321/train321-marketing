"use client";

// The homepage's red Christmas offer bar on the California RBS page. "Apply
// code" uses the checkout's existing listener (RBS_PROMO_EVENT). While this
// offer is live the page's own automatic code is off (page.tsx).

import { LandingChristmasBar } from "@/components/holiday/ChristmasNight";
import type { LmsPromo } from "@/components/holiday/holiday";
import { RBS_PROMO_EVENT, RBS_PROMO_STATE_EVENT } from "./RbsFallBar";

export default function RbsChristmasBar({ canApply, known }: { canApply: boolean; known: LmsPromo | null }) {
  return (
    <LandingChristmasBar
      canApply={canApply}
      known={known}
      promoEvent={RBS_PROMO_EVENT}
      promoStateEvent={RBS_PROMO_STATE_EVENT}
      targetId="rbs-checkout"
      ctaLabel="Get certified"
      dismissKey="t321.ca-rbs.holiday.dismissed"
    />
  );
}
