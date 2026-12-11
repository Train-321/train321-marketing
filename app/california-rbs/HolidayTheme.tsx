"use client";

// Christmas / New Year look — the California RBS page's own pieces. The
// shared parts (bar, hero lights and snow/confetti, page flakes) live in
// components/holiday/HolidayKit. Shown ONLY with ?event=christmas|newyear
// (the page decides on the server). Nothing here touches prices or payment.
//   - RbsHolidayBar      the bar, with this page's promo (RBS20) on a ticket
//                        while the LMS says it's live for these courses;
//                        "Apply code" puts it in the checkout (like the
//                        Thanksgiving bar) and scrolls there;
//   - HolidayCertDecor   hanging baubles (Christmas) or a gold "Hello 20XX"
//                        seal (New Year) on the certificate's free top-right;
//   - HolidayHowDecor    wrapped gifts (Christmas) or fireworks (New Year);
//   - HolidayReviewDecor a holly sprig / gold sparkles on the review card.

import { useEffect, useState } from "react";
import { HolidayBar, Sparkle, holCss, scrollToId } from "@/components/holiday/HolidayKit";
import type { RbsHoliday } from "@/components/holiday/holiday";
import { RBS_PROMO_EVENT } from "./RbsFallBar";

/* ── Bar ─────────────────────────────────────────────────────────────── */

/**
 * The page's promo, but only once the LMS confirms it's live for these
 * courses (the same quote the checkout uses). null = not live → no offer.
 */
function useLivePromo(code: string, courseIds: number[]) {
  const [live, setLive] = useState<{ code: string; offer: string; rest: string } | null | undefined>(code ? undefined : null);
  const key = courseIds.join(",");
  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/ads/ca-rbs/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ promo_code: code, course_ids: key ? key.split(",").map(Number) : [] })
        });
        const d = (await res.json()) as { subtotal?: number; discount?: number; promo?: { name?: string } | null };
        if (cancelled) return;
        const subtotal = Number(d.subtotal) || 0;
        const discount = Number(d.discount) || 0;
        setLive(
          res.ok && d.promo && subtotal > 0 && discount > 0
            ? { code: d.promo.name || code, offer: `${Math.round((discount / subtotal) * 100)}% off`, rest: "" }
            : null
        );
      } catch {
        if (!cancelled) setLive(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, key]);
  return live;
}

export function RbsHolidayBar({
  kind,
  year,
  isRbs,
  promoCode = "",
  courseIds = []
}: {
  kind: RbsHoliday;
  year: number;
  isRbs: boolean;
  /** The page's automatic promo (RBS20): on a ticket only while the LMS says it's live. */
  promoCode?: string;
  courseIds?: number[];
}) {
  const live = useLivePromo(promoCode, courseIds);
  const [applied, setApplied] = useState(false);
  const message =
    kind === "newyear"
      ? `Start ${year} certified — ${isRbs ? "complete your California RBS training" : "finish your training"} online today.`
      : `Give yourself the gift of certification — ${isRbs ? "get RBS certified" : "get certified"} online today.`;
  const offer = live ? { ...live, rest: isRbs ? " your California RBS training" : " your training" } : null;
  return (
    <HolidayBar
      kind={kind}
      year={year}
      message={message}
      offer={offer}
      applied={applied}
      onApply={() => {
        if (!live) return;
        // Same as the Thanksgiving bar: into the checkout's promo field
        // (re-applies it if the buyer removed it), then scroll there.
        window.dispatchEvent(new CustomEvent(RBS_PROMO_EVENT, { detail: { code: live.code } }));
        setApplied(true);
        scrollToId("rbs-checkout");
      }}
      ctaLabel="Get certified"
      onCta={() => scrollToId("rbs-checkout")}
      dismissKey="t321.ca-rbs.holiday.dismissed"
    />
  );
}

/* ── Certificate ─────────────────────────────────────────────────────── */

function Bauble({ color, shine }: { color: string; shine: string }) {
  return (
    <svg viewBox="0 0 40 52" className="t321-hol-bauble__svg">
      <rect x="15" y="0" width="10" height="7" rx="1.5" fill="#c9a34a" />
      <rect x="15" y="0" width="10" height="2" fill="#e8cc7a" />
      <circle cx="20" cy="30" r="19" fill={color} />
      <path d="M2.5 26c11 5 24 5 35 0" stroke={shine} strokeWidth="1.6" fill="none" opacity="0.65" />
      <path d="M3.5 34c10 4.5 23 4.5 33 0" stroke={shine} strokeWidth="1.2" fill="none" opacity="0.45" />
      <ellipse cx="12.5" cy="21" rx="4.2" ry="6.5" fill="#fff" opacity="0.35" transform="rotate(28 12.5 21)" />
    </svg>
  );
}

function Holly() {
  return (
    <svg viewBox="0 0 64 44">
      <path d="M30 22C22 8 8 6 2 10c5 1 6 5 4 8 4-1 7 2 6 6 4-2 8 0 9 4 2-4 6-6 9-6z" fill="#1f7a4d" />
      <path d="M34 22c8-14 22-16 28-12-5 1-6 5-4 8-4-1-7 2-6 6-4-2-8 0-9 4-2-4-6-6-9-6z" fill="#2a8f5c" />
      <circle cx="28" cy="25" r="5" fill="#c8323a" />
      <circle cx="37" cy="26" r="5" fill="#d9434a" />
      <circle cx="32.5" cy="18" r="5" fill="#b92b33" />
      <circle cx="30.5" cy="16.5" r="1.4" fill="#fff" opacity="0.55" />
    </svg>
  );
}

export function HolidayCertDecor({ kind, year }: { kind: RbsHoliday; year: number }) {
  if (kind === "newyear") {
    // A gold foil seal: scalloped edge, "Hello" over the year, two ribbon tails.
    const points = Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      const r = i % 2 ? 44 : 49;
      return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
    }).join(" ");
    return (
      <div className="t321-hol t321-hol-seal" aria-hidden="true">
        <svg viewBox="0 0 100 130">
          <defs>
            <linearGradient id="rbsHolGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f8e3a3" />
              <stop offset="0.45" stopColor="#d7a944" />
              <stop offset="1" stopColor="#a8791f" />
            </linearGradient>
          </defs>
          <path d="M34 82 L24 128 L36 119 L44 130 L50 88 Z" fill="#0b2340" />
          <path d="M66 82 L76 128 L64 119 L56 130 L50 88 Z" fill="#15365e" />
          <polygon points={points} fill="url(#rbsHolGold)" />
          <circle cx="50" cy="50" r="37" fill="none" stroke="#fff6dc" strokeWidth="1.2" opacity="0.8" />
          <circle cx="50" cy="50" r="33.5" fill="none" stroke="#8a6214" strokeWidth="0.6" opacity="0.6" />
          <text x="50" y="41" textAnchor="middle" className="t321-hol-seal__hello">
            HELLO
          </text>
          <text x="50" y="63" textAnchor="middle" className="t321-hol-seal__year">
            {year}
          </text>
        </svg>
      </div>
    );
  }
  return (
    <div className="t321-hol t321-hol-baubles" aria-hidden="true">
      <span className="t321-hol-bauble t321-hol-bauble--a" style={holCss({ "--hol-len": "34px" })}>
        <Bauble color="#c8323a" shine="#ffd7d2" />
      </span>
      <span className="t321-hol-bauble t321-hol-bauble--b" style={holCss({ "--hol-len": "58px" })}>
        <Bauble color="#d4a12f" shine="#fff3c4" />
      </span>
      <span className="t321-hol-bauble t321-hol-bauble--c" style={holCss({ "--hol-len": "22px" })}>
        <Bauble color="#1f7a4d" shine="#c9f2dc" />
      </span>
      <span className="t321-hol-holly t321-hol-holly--cert">
        <Holly />
      </span>
    </div>
  );
}

/* ── How it works ────────────────────────────────────────────────────── */

function Gift({ box, ribbon, lid }: { box: string; ribbon: string; lid: string }) {
  return (
    <svg viewBox="0 0 64 64">
      <rect x="6" y="26" width="52" height="34" rx="3" fill={box} />
      <rect x="2" y="17" width="60" height="12" rx="3" fill={lid} />
      <rect x="28" y="17" width="8" height="43" fill={ribbon} />
      <path d="M32 17c-5-9-17-11-17-4 0 5 10 5 17 4zM32 17c5-9 17-11 17-4 0 5-10 5-17 4z" fill={ribbon} />
      <rect x="6" y="29" width="52" height="3" fill="#000" opacity="0.08" />
    </svg>
  );
}

export function HolidayHowDecor({ kind }: { kind: RbsHoliday }) {
  if (kind === "newyear") {
    return (
      <div className="t321-hol t321-hol-fireworks" aria-hidden="true">
        {[
          { c: "#d7a944", s: 92, x: 0, y: 0, d: 0 },
          { c: "#15365e", s: 60, x: 76, y: 58, d: 0.9 },
          { c: "#e9ae8f", s: 50, x: 14, y: 112, d: 1.7 }
        ].map((f, i) => (
          <span
            key={i}
            className="t321-hol-burst"
            style={holCss({ left: f.x, top: f.y, "--hol-size": `${f.s}px`, "--hol-c": f.c, "--hol-d": `${f.d}s` })}
          >
            <svg viewBox="0 0 100 100">
              {Array.from({ length: 12 }, (_, k) => {
                const a = (k / 12) * Math.PI * 2;
                return (
                  <g key={k}>
                    <line
                      x1={(50 + 14 * Math.cos(a)).toFixed(2)}
                      y1={(50 + 14 * Math.sin(a)).toFixed(2)}
                      x2={(50 + 40 * Math.cos(a)).toFixed(2)}
                      y2={(50 + 40 * Math.sin(a)).toFixed(2)}
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <circle cx={(50 + 47 * Math.cos(a)).toFixed(2)} cy={(50 + 47 * Math.sin(a)).toFixed(2)} r="2.4" fill="currentColor" />
                  </g>
                );
              })}
            </svg>
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="t321-hol t321-hol-gifts" aria-hidden="true">
      <span className="t321-hol-gift t321-hol-gift--a">
        <Gift box="#0b2340" lid="#15365e" ribbon="#d7a944" />
      </span>
      <span className="t321-hol-gift t321-hol-gift--b">
        <Gift box="#c8323a" lid="#d94a50" ribbon="#f3d27a" />
      </span>
      <span className="t321-hol-gift t321-hol-gift--c">
        <Gift box="#f4efe3" lid="#fffaf0" ribbon="#1f7a4d" />
      </span>
    </div>
  );
}

/* ── Checkout review card ────────────────────────────────────────────── */

export function HolidayReviewDecor({ kind }: { kind: RbsHoliday }) {
  if (kind === "newyear") {
    return (
      <span className="t321-hol t321-hol-review t321-hol-review--sparks" aria-hidden="true">
        <span className="t321-hol-spark t321-hol-spark--static" style={holCss({ "--hol-size": "18px", "--hol-d": "0s" })}>
          <Sparkle />
        </span>
        <span className="t321-hol-spark t321-hol-spark--static" style={holCss({ "--hol-size": "11px", "--hol-d": "0.8s" })}>
          <Sparkle />
        </span>
      </span>
    );
  }
  return (
    <span className="t321-hol t321-hol-review t321-hol-holly" aria-hidden="true">
      <Holly />
    </span>
  );
}
