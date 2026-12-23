"use client";

// The homepage's Christmas night (components/v5/HomeHoliday) on the two
// landing pages with a checkout: /enrollment and /california-rbs. The
// decoration is attached to the page from outside (AttachAll), so the checkout
// markup is not changed; it is click-through and hidden from assistive tech.
// The sky itself (ChristmasNightSky) is placed in each hero.

import { useEffect, useState } from "react";
import { AttachAll, ChristmasGreetingBar, ChristmasPromoBar, Gifts, SnowCap, Swag } from "@/components/v5/HomeHoliday";
import { useLmsPromo, type LmsPromo } from "@/components/holiday/HolidayKit";
import { HOME_HOLIDAY_PROMO } from "@/components/holiday/holiday";
import { Bells, ChristmasScene } from "@/components/v5/christmas/ChristmasArt";
import "./christmas-night.css";

/**
 * The homepage's offer bar for a page with its own checkout. The offer shows
 * only while the LMS says the code is live; "Apply code" sends it to the
 * checkout as a window event (`promoEvent`), and the checkout reports the code
 * it is using back (`promoStateEvent`). `canApply` is false when there's
 * no checkout to take a code (or it runs against the staging LMS): then, or
 * with no live code, the bar is a greeting. `arrival`: the page's own code
 * that its checkout applies on arrival (already confirmed by the LMS); the bar
 * then shows that one, as applied, instead of HOLIDAY20.
 */
export function LandingChristmasBar({
  canApply,
  arrival = null,
  promoEvent,
  promoStateEvent,
  targetId,
  ctaLabel,
  dismissKey
}: {
  canApply: boolean;
  arrival?: LmsPromo | null;
  promoEvent: string;
  promoStateEvent: string;
  targetId: string;
  ctaLabel: string;
  dismissKey: string;
}) {
  const asked = useLmsPromo(canApply && !arrival ? HOME_HOLIDAY_PROMO : "");
  const live = arrival ?? asked;
  const [code, setCode] = useState(arrival?.code ?? "");
  useEffect(() => {
    const onState = (e: Event) => setCode(String((e as CustomEvent<{ code?: string }>).detail?.code || ""));
    window.addEventListener(promoStateEvent, onState);
    return () => window.removeEventListener(promoStateEvent, onState);
  }, [promoStateEvent]);
  // Asking the LMS: hold the button back so it doesn't change under the
  // cursor, but for 3s at most (like the homepage bar).
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setWaited(true), 3000);
    return () => window.clearTimeout(t);
  }, []);
  if (live) {
    return (
      <ChristmasPromoBar
        live={live}
        applied={code.trim().toUpperCase() === live.code.toUpperCase()}
        onApply={() => window.dispatchEvent(new CustomEvent(promoEvent, { detail: { code: live.code } }))}
        targetId={targetId}
        dismissKey={dismissKey}
      />
    );
  }
  return <ChristmasGreetingBar ctaLabel={live === undefined && !waited ? "" : ctaLabel} targetId={targetId} dismissKey={dismissKey} />;
}

export function EnrollChristmasPieces() {
  return (
    <>
      {/* The tree and sleigh on the snowy hills, bottom-right of the hero. */}
      <AttachAll to=".v10--hol-christmas .v10-hero">
        <ChristmasScene className="t321-hol-home hh-xscene" />
      </AttachAll>
      {/* Snow on the checkout card, like the homepage's course finder card. */}
      <AttachAll to=".v10--hol-christmas .v10-card">
        <SnowCap className="hh-snowcap--card" />
      </AttachAll>
      <AttachAll to=".v10--hol-christmas .v10-section--gifts > .v10-wrap">
        <span className="t321-hol-home hh-head-bells" aria-hidden="true">
          <Bells />
        </span>
      </AttachAll>
      <AttachAll to=".v10--hol-christmas .v10-section--gifts">
        <Gifts side="right" tones={["green", "red", "ice"]} />
      </AttachAll>
      <AttachAll to=".v10--hol-christmas .v10-closer">
        <Swag scallops={4} className="hh-swag--lights" />
      </AttachAll>
    </>
  );
}

export function RbsChristmasPieces() {
  return (
    <AttachAll to=".rbs--hol-christmas .rbs-hero">
      <ChristmasScene className="t321-hol-home hh-xscene" />
    </AttachAll>
  );
}
