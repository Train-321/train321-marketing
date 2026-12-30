"use client";

// The New Year offer bar at the very top of the page. The offer shows only
// while the LMS says the code is live; "Apply code" is handled by the page
// (cart on the homepage, checkout field on the landing pages). With no live
// code it's a greeting with a button down to the courses / checkout.

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { scrollToId, useLmsPromo, type LmsPromo } from "@/components/holiday/HolidayKit";
import { HOME_HOLIDAY_PROMO } from "@/components/holiday/holiday";
import { nyImg } from "./engine";
import "./newyear.css";

const TONES = ["#f3dca6", "#ffffff", "#c9973f", "#e3b75f"];

/** A small burst of gold paper where something was clicked. */
export function GoldPop({ x, y }: { x?: number; y?: number }) {
  return (
    <span className="ny-pop" style={x === undefined ? undefined : { left: x, top: y }} aria-hidden="true">
      {Array.from({ length: 20 }, (_, i) => {
        const a = (i / 20) * Math.PI * 2;
        const d = 32 + (i % 4) * 13;
        const style = { "--c": TONES[i % 4], "--x": `${Math.round(Math.cos(a) * d)}px`, "--y": `${Math.round(Math.sin(a) * d * 0.8)}px` };
        return <i key={i} style={style as CSSProperties} />;
      })}
    </span>
  );
}

export default function NewYearBar({
  live,
  applied,
  onApply,
  ctaLabel,
  targetId,
  dismissKey
}: {
  /** The live promo; null / undefined = greeting only. */
  live: LmsPromo | null | undefined;
  applied: boolean;
  /** Puts the code where this page's checkout reads it. */
  onApply: () => void;
  /** Greeting button; empty = no button (still asking the LMS). */
  ctaLabel: string;
  /** Scrolled to by the button, and a moment after applying. */
  targetId: string;
  /** sessionStorage key: × hides the bar for the rest of the visit. */
  dismissKey: string;
}) {
  const [burst, setBurst] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(dismissKey)) setDismissed(true);
    } catch {
      /* storage unavailable — show the bar */
    }
  }, [dismissKey]);
  if (dismissed) return null;

  return (
    <div className={`ny-bar${live ? "" : " ny-bar--greeting"}`} role="region" aria-label={live ? "New Year offer" : "Happy New Year"}>
      <div className="ny-bar__in">
        <span className="ny-bar__hi">Happy New Year</span>
        {live ? (
          <>
            <span className="ny-bar__deal">
              <strong>{live.offer}</strong>
              {live.rest}
            </span>
            <div className="ny-tag">
              <span className="ny-tag__code">{live.code}</span>
              {applied ? (
                <span className="ny-tag__btn is-done" role="status">
                  <i className="fas fa-check" aria-hidden="true" /> Applied
                </span>
              ) : (
                <button
                  type="button"
                  className="ny-tag__btn"
                  aria-label={`Apply code ${live.code}`}
                  onClick={() => {
                    onApply();
                    setBurst((n) => n + 1);
                    // let "Applied" show for a moment, then go to the courses / checkout
                    window.setTimeout(() => scrollToId(targetId), 1300);
                  }}
                >
                  Apply code
                </button>
              )}
              {burst > 0 && <GoldPop key={burst} />}
            </div>
          </>
        ) : (
          <>
            <span className="ny-bar__deal">from all of us at Train 321</span>
            {ctaLabel && (
              <button type="button" className="ny-bar__cta" onClick={() => scrollToId(targetId)}>
                {ctaLabel}
              </button>
            )}
          </>
        )}
      </div>
      <div className="ny-bar__art" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={nyImg("firework-1")} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={nyImg("firework-2")} alt="" />
        {/* Phones and tablets: a little skyline under them */}
        <span className="ny-bar__city" />
      </div>
      <button
        type="button"
        className="ny-bar__x"
        aria-label="Dismiss New Year message"
        onClick={() => {
          setDismissed(true);
          try {
            window.sessionStorage.setItem(dismissKey, "1");
          } catch {
            /* ignore */
          }
        }}
      >
        <i className="fas fa-times" aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * The bar on a page with its own checkout (/enrollment, /california-rbs), wired
 * like the Christmas one there: "Apply code" sends the code to the checkout as
 * a window event (`promoEvent`) and the checkout reports the code it's using
 * back (`promoStateEvent`). `canApply` false = no checkout to take a code.
 * `arrival`: the code that page's checkout already applies by itself.
 */
export function LandingNewYearBar({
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
  // Asking the LMS: hold the button back so it doesn't change under the cursor, for 3s at most.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setWaited(true), 3000);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <NewYearBar
      live={live}
      applied={Boolean(live && code.trim().toUpperCase() === live.code.toUpperCase())}
      onApply={() => live && window.dispatchEvent(new CustomEvent(promoEvent, { detail: { code: live.code } }))}
      ctaLabel={live === undefined && !waited ? "" : ctaLabel}
      targetId={targetId}
      dismissKey={dismissKey}
    />
  );
}
