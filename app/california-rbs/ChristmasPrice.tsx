"use client";

// While the Christmas promo runs, this page's own automatic code (RBS1399) is
// off, so the hero and the phone Enroll bar start at the list price and switch
// to the Christmas price when the checkout reports that its code is on. Both
// prices are the LMS's own quotes (page.tsx), so they match the checkout.

import { useEffect, useState } from "react";
import { RBS_PROMO_STATE_EVENT } from "./RbsFallBar";
import StickyEnroll from "./StickyEnroll";

/** True while the checkout is using `code`. */
function useCodeOn(code: string): boolean {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const onState = (e: Event) => setCurrent(String((e as CustomEvent<{ code?: string }>).detail?.code || ""));
    window.addEventListener(RBS_PROMO_STATE_EVENT, onState);
    return () => window.removeEventListener(RBS_PROMO_STATE_EVENT, onState);
  }, []);
  return current.trim().toUpperCase() === code.toUpperCase();
}

export function ChristmasHeroPrice({ code, list, now, save }: { code: string; list: string; now: string; save: string }) {
  const on = useCodeOn(code);
  return (
    <p className="rbs-hero__price">
      <strong>{on ? now : list}</strong>
      {on && (
        <>
          <s>
            <span className="rbs-sr-only">Regular price </span>
            {list}
          </s>
          {save && <span className="rbs-hero__save">{save}</span>}
        </>
      )}
      <span className="rbs-hero__price-note">One-time payment</span>
    </p>
  );
}

export function ChristmasStickyEnroll({ code, list, now }: { code: string; list: string; now: string }) {
  return <StickyEnroll label={`Enroll now — ${useCodeOn(code) ? now : list}`} />;
}
