"use client";

// Christmas / New Year for the v5 homepage — with ?event=christmas or
// ?event=newyear, or by default on "/" (HomeV5 decides). Look only: prices, cart and checkout are
// untouched; the checkout still validates any code.
//   - HomeHolidayBar           the offer bar at the very top of the page (above
//                              the site header). Shows the promo ONLY while the
//                              LMS says it's live (Promo Codes is the on/off
//                              switch, no deploy); "Apply code" puts it in the
//                              cart. No live code → greeting + "Find your course".
//   - HomeChristmasDecor  hero: a Christmas night — deep blue sky, stars, a
//                         soft moon glow, fine white snowflakes, snowy hills
//                         with pines, Santa's sleigh and gold reindeer past
//                         the moon (all behind the content); a stack of lit
//                         gifts on the photo's corner; snow on the search bar.
//   - HomeChristmasPanelDecor  course finder map card: snow cap, gold bells.
//   - HomeChristmasListDecor   above the course cards: an evergreen swag in gold
//                              ribbon with twinkle lights and gold bells.
//   - HomeChristmasSections    the other sections: snow caps on the category
//                              cards, a string of warm lights on the dark stats
//                              band, golden bells over "How it works", the swag
//                              again on the final call to action, small stacks
//                              of gifts in two bottom corners (popular courses,
//                              final call to action) — and a few gold
//                              glints.
//   - HomeSnowfall        the same gentle snow over the rest of the page while
//                         the hero is out of view.
// Decoration is click-through and hidden from assistive tech; motion stops
// under prefers-reduced-motion (holiday-home.css).

import { useEffect, useId, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useCart } from "@/components/cart/CartContext";
import { HolidayBar, holCss, scrollToId, useLmsPromo, type LmsPromo } from "@/components/holiday/HolidayKit";
import { HOME_HOLIDAY_PROMO, type RbsHoliday } from "@/components/holiday/holiday";
import { EXPLORER_ID } from "./FinderContext";
import { Bells, Gift, ChristmasScene, GiftSleigh, Glint, GoldBell, type GiftTone } from "./christmas/ChristmasArt";
import "./holiday-home.css";

/* ── Bar (at the very top of the page) ──────────────────────────────────── */

/**
 * A slot just above the site header, made only while the event is on and
 * removed again on the way out — the layout itself never changes.
 */
function useTopSlot(): HTMLElement | null {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const header = document.querySelector(".t321-mkt-header");
    const el = document.createElement("div");
    el.className = "t321-hol-topslot";
    if (header?.parentNode) header.parentNode.insertBefore(el, header);
    else document.querySelector("#main")?.prepend(el);
    setSlot(el);
    return () => {
      el.remove();
    };
  }, []);
  return slot;
}

export default function HomeHolidayBar({ kind, year }: { kind: RbsHoliday; year: number }) {
  const { promoCode, applyPromo } = useCart();
  const live = useLmsPromo(HOME_HOLIDAY_PROMO);
  const slot = useTopSlot();
  const applied = Boolean(live && promoCode.toUpperCase() === live.code.toUpperCase());
  const message =
    kind === "newyear"
      ? `Start ${year} compliant — food, alcohol and workplace training online.`
      : "Season’s greetings from coast to coast.";
  // Wait briefly for the promo check (offer or null), so the bar normally
  // appears once, complete — but never more than 3s, in case the LMS is slow.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setWaited(true), 3000);
    return () => window.clearTimeout(t);
  }, []);
  if (!slot || (live === undefined && !waited)) return null;
  if (kind === "christmas" && live) {
    return createPortal(
      <ChristmasPromoBar
        live={live}
        applied={applied}
        onApply={() => applyPromo(live.code)}
        targetId={EXPLORER_ID}
        dismissKey="t321.home.holiday.dismissed"
      />,
      slot
    );
  }
  return createPortal(
    <HolidayBar
      kind={kind}
      year={year}
      className={kind === "christmas" ? "t321-hol-bar--home" : ""}
      message={message}
      offer={live ?? null}
      applied={applied}
      onApply={() => {
        if (!live) return;
        applyPromo(live.code);
        scrollToId(EXPLORER_ID);
      }}
      ctaLabel="Find your course"
      onCta={() => scrollToId(EXPLORER_ID)}
      dismissKey="t321.home.holiday.dismissed"
    />,
    slot
  );
}

/* ── Christmas top bar: the promo as a wrapped gift ─────────────────────── */

// A burst of little sparkles and confetti from the Apply button.
const POP = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2 + (i % 2 ? 0.17 : 0);
  const d = 46 + ((i * 17) % 4) * 14;
  return {
    i,
    dx: Math.round(Math.cos(a) * d),
    dy: Math.round(Math.sin(a) * d * 0.8) - 8,
    tone: ["gold", "red", "gold", "green", "white", "gold"][i % 6],
    star: i % 3 === 0
  };
});

/** The burst of sparkles and confetti from an Apply button; a new `burst` number replays it. */
export function SparkPop({ burst }: { burst: number }) {
  if (!burst) return null;
  return (
    <span key={burst} className="hh-pop" aria-hidden="true">
      {POP.map((p) => (
        <span
          key={p.i}
          className={`hh-pop__bit hh-pop__bit--${p.tone}${p.star ? " hh-pop__bit--star" : ""}`}
          style={holCss({ "--hh-dx": `${p.dx}px`, "--hh-dy": `${p.dy}px`, animationDelay: `${(p.i % 4) * 0.03}s` })}
        />
      ))}
    </span>
  );
}

/**
 * The Christmas top bar: the offer wrapped like a present — red with a gold
 * ribbon and bow, the deal in gold, the code and a gold "Apply code" that puts
 * it in the cart (as before) with a pop of sparkles, then, after a short
 * pause, scrolls to the courses. Closing it hides it for the visit, like the other holiday bars.
 */
// The right side of the Christmas bar: warm lights swagged across, a holly
// sprig, three little presents, a gold bell and a few sparkles.
const BAR_SWAGS: Array<[number, number]> = [[0, 40], [40, 80], [80, 120], [120, 160], [160, 200], [200, 240], [240, 280]];
function BarDecor({ className = "hh-pbar__decor" }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const bulbs = BAR_SWAGS.flatMap(([a, b], i) => [
    { x: (a + b) / 2, y: 12.6, c: i % 2 ? "#fff6dc" : "#ffd36b" },
    { x: b, y: 5.4, c: "#ffe7a1" }
  ]);
  const gift = (x: number, yb: number, w: number, hh: number, front: string, top: string, rib: string) => (
    <g>
      <rect x={x} y={yb - hh} width={w} height={hh} rx="1.2" fill={front} />
      <rect x={x - 1} y={yb - hh - 3} width={w + 2} height="4" rx="1" fill={top} />
      <rect x={x + w / 2 - 1.6} y={yb - hh - 3} width="3.2" height={hh + 3} fill={rib} />
      <path d={`M${x + w / 2} ${yb - hh - 3}c-5 -6 -9 -1 -4 1.5M${x + w / 2} ${yb - hh - 3}c5 -6 9 -1 4 1.5`} stroke={rib} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <svg className={className} viewBox="0 0 280 48" aria-hidden="true">
      <defs>
        <radialGradient id={id + "g"}>
          <stop offset="0" stopColor="#fff1c4" />
          <stop offset="0.4" stopColor="#ffd56b" stopOpacity="0.65" />
          <stop offset="1" stopColor="#ffd56b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "b"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4c4" />
          <stop offset="0.5" stopColor="#e9b84a" />
          <stop offset="1" stopColor="#94640f" />
        </linearGradient>
      </defs>
      <path d={"M0 5.4" + BAR_SWAGS.map(([a, b]) => ` Q${(a + b) / 2} 20 ${b} 5.4`).join("")} fill="none" stroke="#3b2a10" strokeWidth="0.8" opacity="0.7" />
      {bulbs.map((l, i) => (
        <g key={i} className="hh-fir-light" style={{ animationDelay: -((i * 0.53) % 2.4) + "s" }}>
          <circle cx={l.x} cy={l.y} r="5" fill={`url(#${id}g)`} />
          <circle cx={l.x} cy={l.y} r="1.6" fill={l.c} />
        </g>
      ))}
      {/* holly sprig */}
      <g transform="translate(34 34)">
        <path d="M0 0C-6 -6 -16 -4 -19 2C-14 1 -12 6 -7 4C-6 8 -2 7 0 0Z" fill="#1f7a4d" />
        <path d="M0 0C6 -6 16 -4 19 2C14 1 12 6 7 4C6 8 2 7 0 0Z" fill="#2c9a68" />
        <circle cx="-2.5" cy="-2" r="3" fill="#d42a3f" />
        <circle cx="2.8" cy="-1.4" r="3" fill="#b81d33" />
        <circle cx="0" cy="-5.6" r="3" fill="#e2445c" />
      </g>
      {/* little presents */}
      {gift(84, 44, 20, 15, "#e5bf62", "#f6e2a6", "#b81d33")}
      {gift(108, 44, 16, 22, "#13734b", "#2c9a68", "#f3cf6e")}
      {gift(128, 44, 14, 11, "#f6efe2", "#fffaf0", "#b81d33")}
      {/* gold bell */}
      <g transform="translate(196 22)">
        <path d="M0 -10c-6 0 -9 5 -9 11c0 5 -2 7 -4 9h26c-2 -2 -4 -4 -4 -9c0 -6 -3 -11 -9 -11Z" fill={`url(#${id}b)`} />
        <circle cx="0" cy="12" r="2.6" fill="#a8761c" />
        <path d="M-6 -11l6 3 6 -3" stroke="#b81d33" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>
      {[[66, 26, 4], [160, 30, 3.5], [228, 34, 4.5], [250, 22, 3]].map(([x, y, r], i) => (
        <path key={i} className="hh-xspark" d={sparkPath(x, y, r)} fill="#ffe7a1" style={{ animationDelay: -i * 0.41 + "s" }} />
      ))}
    </svg>
  );
}

/** The satin ribbon and bow round the Christmas bar. */
function BarBow() {
  return (
    <span className="hh-pbar__wrap" aria-hidden="true">
      <span className="hh-pbar__ribbon" />
      <svg className="hh-pbar__bow" viewBox="0 0 40 24">
        <path d="M20 13C14 1 2 2 5 11C7 17 15 15 20 13Z" fill="#f3cf6e" />
        <path d="M20 13C26 1 38 2 35 11C33 17 25 15 20 13Z" fill="#d9a441" />
        <path d="M19 13l-6 10M21 13l6 9" stroke="#e9b84a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="20" cy="13" r="3.6" fill="#c48d26" />
      </svg>
    </span>
  );
}

/**
 * The same red bar as a greeting: no code, just a button down to the checkout
 * (no button while `ctaLabel` is empty). For /enrollment and /california-rbs
 * when the promo isn't live.
 */
export function ChristmasGreetingBar({ ctaLabel, targetId, dismissKey }: { ctaLabel?: string; targetId: string; dismissKey: string }) {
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
    <div className="hh-pbar" role="region" aria-label="Merry Christmas">
      <div className="hh-pbar__inner">
        <BarBow />
        <span className="hh-promo__deal">
          <strong>Merry Christmas</strong>
          <span className="hh-promo__rest">from all of us at Train 321</span>
        </span>
        {ctaLabel && (
          <div className="hh-promo__ticket hh-promo__ticket--cta">
            <button type="button" className="hh-promo__btn" onClick={() => scrollToId(targetId)}>
              {ctaLabel}
            </button>
          </div>
        )}
        <BarDecor className="hh-pbar__decor-m" />
      </div>
      <BarDecor />
      <button
        type="button"
        className="hh-pbar__close"
        aria-label="Dismiss holiday message"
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

export function ChristmasPromoBar({
  live,
  applied,
  onApply,
  targetId,
  dismissKey
}: {
  live: LmsPromo;
  applied: boolean;
  /** Puts the code where this page's checkout reads it. */
  onApply: () => void;
  /** Scrolled to a moment after applying. */
  targetId: string;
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
    <div className="hh-pbar" role="region" aria-label="Christmas offer">
      <div className="hh-pbar__inner">
        <BarBow />
        <span className="hh-promo__deal">
          <strong>{live.offer}</strong>
          {live.rest}
        </span>
        <div className={`hh-promo__ticket${applied ? " is-applied" : ""}`}>
          <span className="hh-promo__code">{live.code}</span>
          {applied ? (
            <span className="hh-promo__btn hh-promo__btn--done" role="status">
              <i className="fas fa-check" aria-hidden="true" /> Applied
            </span>
          ) : (
            <button
              type="button"
              className="hh-promo__btn"
              aria-label={`Apply code ${live.code}`}
              onClick={() => {
                onApply();
                setBurst((n) => n + 1);
                // let the sparkles and "Applied" show for a moment, then go to the courses / checkout
                window.setTimeout(() => scrollToId(targetId), 1800);
              }}
            >
              Apply code
            </button>
          )}
          <SparkPop burst={burst} />
        </div>
        {/* phones: the same lights and presents, in the bar's own layout */}
        <BarDecor className="hh-pbar__decor-m" />
      </div>
      <BarDecor />
      <button
        type="button"
        className="hh-pbar__close"
        aria-label="Dismiss holiday message"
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

/* ── Snow (fine, line-drawn flakes) ─────────────────────────────────────── */

// A slim ice crystal: six needle arms with fine side branches around a clear
// hexagon core, in hairline strokes that stay thin at any size.
function IceCrystal() {
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <g key={r} transform={`rotate(${r} 50 50)`}>
          <path d="M50 41V3" vectorEffect="non-scaling-stroke" />
          <path d="M50 14l-8-8M50 14l8-8M50 27l-9-9M50 27l9-9" vectorEffect="non-scaling-stroke" />
        </g>
      ))}
      <path d="M50 41l7.8 4.5v9L50 59l-7.8-4.5v-9z" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

// Fixed values (server and browser agree): small line flakes in three depths
// with a few fine specks between them.
const FLAKES = Array.from({ length: 48 }, (_, i) => {
  const depth = i % 3;
  const crystal = i % 4 !== 0;
  return {
    i,
    depth,
    crystal,
    x: (i * 23.7 + 7) % 100,
    size: crystal ? [6, 8, 10][depth] + ((i * 7) % 3) : [1.5, 2, 2.5][depth],
    dur: [24, 18, 13][depth] + ((i * 5) % 6),
    delay: -((i * 11) % 23),
    spin: 10 + ((i * 7) % 12),
    drift: (i % 2 ? 1 : -1) * (12 + ((i * 3) % 30)),
    extra: i >= 30
  };
});

function Flakes({ count }: { count: number }) {
  return (
    <>
      {FLAKES.slice(0, count).map((f) => (
        <span
          key={f.i}
          className={`hh-flake hh-flake--d${f.depth}${f.crystal ? " hh-flake--ice" : ""}${f.extra ? " hh-flake--extra" : ""}`}
          style={holCss({
            left: `${f.x}%`,
            "--hh-size": `${f.size}px`,
            "--hh-dur": `${f.dur}s`,
            "--hh-delay": `${f.delay}s`,
            "--hh-spin": `${f.spin}s`,
            "--hh-drift": `${f.drift}px`
          })}
        >
          {f.crystal ? <IceCrystal /> : null}
        </span>
      ))}
    </>
  );
}

/** One fine, line-drawn snowflake (a quiet watermark). */
function LineFlake({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round">
      {Array.from({ length: 6 }, (_, k) => (
        <g key={k} transform={`rotate(${k * 60} 50 50)`}>
          <path d="M50 50V4" />
          <path d="M50 16l-7-7M50 16l7-7M50 28l-10-10M50 28l10-10M50 39l-6-6M50 39l6-6" />
        </g>
      ))}
      <circle cx="50" cy="50" r="5" />
    </svg>
  );
}


/* ── Shared pieces: swag, sparkles, snow cap, portals ───────────────────── */

/**
 * A slim evergreen swag wrapped in gold ribbon with warm twinkle lights,
 * hanging in `scallops` drapes across its box. Along each drape (a Q curve
 * with its control point in the middle) y = 6 + 88·t·(1−t).
 */
export function Swag({ scallops, className }: { scallops: number; className: string }) {
  const gold = `hhSwagGold${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const w = 1000 / scallops;
  const d = `M0 6${Array.from({ length: scallops }, (_, i) => `Q${(i + 0.5) * w} 50 ${(i + 1) * w} 6`).join("")}`;
  const lights = Array.from({ length: scallops }, (_, s) =>
    [0.14, 0.32, 0.5, 0.68, 0.86].map((t, k) => ({ x: ((s + t) / scallops) * 100, y: 6 + 88 * t * (1 - t), k: s * 5 + k }))
  ).flat();
  return (
    <div className={`t321-hol-home hh-swag ${className}`} aria-hidden="true">
      <svg className="hh-swag__rope" viewBox="0 0 1000 56" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c9962f" />
            <stop offset="0.5" stopColor="#fbe7a6" />
            <stop offset="1" stopColor="#c9962f" />
          </linearGradient>
        </defs>
        <path d={d} className="hh-swag__pine hh-swag__pine--a" />
        <path d={d} className="hh-swag__pine hh-swag__pine--b" />
        <path d={d} className="hh-swag__pine hh-swag__pine--c" />
        <path d={d} className="hh-swag__ribbon" stroke={`url(#${gold})`} />
        <path d={d} className="hh-swag__shine" />
      </svg>
      {lights.map((l) => (
        <span
          key={l.k}
          className="hh-swag__light"
          style={holCss({ left: `${l.x}%`, top: `${l.y}px`, animationDelay: `${-((l.k * 0.37) % 2.2)}s` })}
        />
      ))}
      {Array.from({ length: scallops + 1 }, (_, i) => (
        <GoldBell
          key={i}
          className="hh-swag__bell"
          style={holCss({ left: `${(i / scallops) * 100}%`, animationDelay: `${-i * 0.7}s` })}
        />
      ))}
    </div>
  );
}

/** Gold glints that blink on and off. at: [top %, left %, size px, delay s]. */
type GlintAt = [number, number, number, number];
function Glints({ at }: { at: GlintAt[] }) {
  return (
    <>
      {at.map(([top, left, size, delay], k) => (
        <Glint
          key={k}
          className="t321-hol-home hh-glint"
          style={{ top: `${top}%`, left: `${left}%`, width: size, height: size, animationDelay: `${delay}s` }}
        />
      ))}
    </>
  );
}

/** A soft white snow cap with three small icicles, for a card's top edge. */
export function SnowCap({ className = "" }: { className?: string }) {
  return (
    <svg className={`t321-hol-home hh-snowcap ${className}`} viewBox="0 0 380 34" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="hhCapSnow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6eef8" />
        </linearGradient>
      </defs>
      <path
        d="M14 14C14 7 20 4 28 5C44 1 60 3 74 6C92 2 112 2 128 6C148 1 170 2 186 6C204 1 226 2 244 6C262 1 284 2 300 6C318 2 338 3 352 5C360 4 366 8 366 14C366 18 362 20 356 20C352 22 346 21 342 20L338 29L333 20C300 23 262 22 230 21L226 33L221 21C180 23 140 22 104 21L100 28L96 21C72 22 46 22 26 20C19 20 14 18 14 14Z"
        fill="url(#hhCapSnow)"
      />
      <path d="M30 8C70 4 120 6 160 7" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.9" />
    </svg>
  );
}

/** Portal children into every element matching `to` (found after mount). */
export function AttachAll({ to, children }: { to: string; children: ReactNode }) {
  const [hosts, setHosts] = useState<HTMLElement[]>([]);
  useEffect(() => {
    setHosts(Array.from(document.querySelectorAll<HTMLElement>(to)));
  }, [to]);
  return <>{hosts.map((h, i) => createPortal(children, h, `${to}-${i}`))}</>;
}

/* ── Hero: snow behind; a small scene on the photo, snow on the search bar ─ */

// Fixed star field (server and browser agree): small, mostly in the upper sky.
const STARS = Array.from({ length: 46 }, (_, i) => ({
  i,
  x: (i * 37.3 + 11) % 100,
  y: ((i * 19.7 + 5) % 62) + 1,
  s: [1, 1.5, 2, 1.2, 2.6][i % 5],
  d: -((i * 0.73) % 4)
}));

function Stars() {
  return (
    <div className="hh-stars">
      {STARS.map((s) => (
        <span
          key={s.i}
          className="hh-star"
          style={holCss({ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s` })}
        />
      ))}
    </div>
  );
}

/** Snowy hills along the bottom of the hero, with a few small pines —
 *  white at the very bottom, so the hero melts into the page below. */
function Hills() {
  const pines: Array<[number, number, number]> = [
    [70, 66, 1], [96, 60, 0.8], [118, 64, 1.15], [742, 54, 0.9], [768, 50, 1.2], [930, 62, 0.85]
  ];
  return (
    <svg className="hh-hills" viewBox="0 0 1000 120" preserveAspectRatio="none">
      <defs>
        <linearGradient id="hhHillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9cbe4" />
          <stop offset="1" stopColor="#e4edf8" />
        </linearGradient>
        <linearGradient id="hhHillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef4fb" />
          <stop offset="0.6" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <path d="M0 70C120 40 230 52 330 64C450 78 560 40 690 46C810 52 900 72 1000 58V120H0Z" fill="url(#hhHillBack)" opacity="0.75" />
      {pines.map(([x, y, k], i) => (
        <path key={i} d={`M${x} ${y - 20 * k}L${x + 7 * k} ${y}H${x - 7 * k}Z`} fill="#2f8a5a" opacity="0.8" />
      ))}
      <path d="M0 92C150 70 300 82 450 90C600 98 760 72 1000 84V120H0Z" fill="url(#hhHillFront)" />
    </svg>
  );
}

function SkyDeer({ x, y, d, gold }: { x: number; y: number; d: number; gold: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="hh-sky-deer" fill={gold} style={{ animationDelay: `${d}s` }}>
        <ellipse cx="22" cy="24" rx="14" ry="6.2" />
        <path d="M29 21L38 8L44 11L36 26Z" />
        <ellipse cx="44" cy="9.5" rx="6" ry="3.4" transform="rotate(-14 44 9.5)" />
        <circle cx="8.5" cy="20.5" r="2.6" />
        <g fill="none" stroke={gold} strokeLinecap="round" strokeLinejoin="round">
          <path strokeWidth="1.5" d="M40.5 7L38 -2M39.2 2.5L35 1M42.5 6.5L46 -2M44.3 2L48.5 1" />
          <path strokeWidth="2.6" d="M33 27L43 32L48 30M30 28L38 36L43 36M12 27L3 31L0 36M15 28L8 35L4 39" />
        </g>
      </g>
    </g>
  );
}

/** A four-point sparkle centred on (x, y). */
const sparkPath = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

// Gold sparkles: a short trail behind the sleigh and a few around the reindeer.
const SLEIGH_SPARKS: Array<[number, number, number]> = [
  [34, 78, 4.2], [20, 84, 3], [8, 76, 2.2], [52, 88, 2.6], [176, 30, 3.2], [232, 16, 2.6], [300, 6, 3.6], [270, 52, 2.4]
];

/** Santa's sleigh and three reindeer gliding across the night sky (past the
 *  moon), in the empty band above the hero content. The reindeer, reins and
 *  runners are gold with a shine sweeping across, trailed by gold sparks. */
export function NightSleigh() {
  const gid = `hhSleighGold${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const gold = `url(#${gid})`;
  return (
    <svg className="hh-sky-sleigh" viewBox="0 -6 330 92" fill="currentColor">
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="330" y2="0">
          <stop offset="0" stopColor="#d9a441" />
          <stop offset="0.38" stopColor="#f3cf6e" />
          <stop offset="0.5" stopColor="#fff6d2" />
          <stop offset="0.62" stopColor="#f3cf6e" />
          <stop offset="1" stopColor="#d9a441" />
          <animateTransform attributeName="gradientTransform" type="translate" from="-330 0" to="330 0" dur="2.8s" repeatCount="indefinite" />
        </linearGradient>
      </defs>
      {SLEIGH_SPARKS.map(([x, y, r], k) => (
        <path key={k} className="hh-sky-spark" d={sparkPath(x, y, r)} fill="#ffe7a1" style={{ animationDelay: `${-k * 0.27}s` }} />
      ))}
      <path d="M114 50L190 44L244 37L296 26" fill="none" stroke={gold} strokeWidth="1" opacity="0.9" />
      <g transform="translate(44 26)">
        <circle cx="20" cy="20" r="10" />
        <path d="M30 30C29 20 33 15 39 15C45 15 49 20 48 30Z" />
        <circle cx="40" cy="11" r="5.2" />
        <path d="M35 9C36 2 43 0 47 5L52 9L45 9Z" fill="#e0283f" />
        <circle cx="52.5" cy="9.5" r="2" fill="#fff" />
        <path d="M6 34C6 24 9 18 15 18C16 26 20 30 28 30H56C62 30 66 27 68 21C73 23 75 30 71 37C69 42 64 44 58 44H18C10 44 6 41 6 34Z" fill="#e0283f" />
        <path d="M15 18C16 26 20 30 28 30H56C62 30 66 27 68 21" fill="none" stroke={gold} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M2 53H62C70 53 75 49 76 43M20 44V53M52 44V53" fill="none" stroke={gold} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <SkyDeer x={150} y={26} d={0} gold={gold} />
      <SkyDeer x={204} y={19} d={-0.3} gold={gold} />
      <SkyDeer x={258} y={12} d={-0.6} gold={gold} />
    </svg>
  );
}

/** The night sky behind a hero (also on /enrollment and /california-rbs). */
export function ChristmasNightSky() {
  return (
    <div className="t321-hol-home hh-hero hh-hero--night" aria-hidden="true">
      <Stars />
      <span className="hh-moon" />
      <NightSleigh />
      <LineFlake className="hh-mark hh-mark--a" />
      <LineFlake className="hh-mark hh-mark--b" />
      <div className="hh-snow">
        <Flakes count={48} />
      </div>
      <Glints at={[[41, 24.5, 16, -0.4], [30, 50.5, 12, -1.6]]} />
      <Hills />
    </div>
  );
}

export function HomeChristmasDecor() {
  return (
    <>
      <ChristmasNightSky />
      {/* The same snow cap as the map card, on the search bar. */}
      {/* The tree and the sleigh of gifts on the photo's bottom-right corner. */}
      <AttachAll to=".v5--hol-christmas .v5-hero__visual">
        <ChristmasScene className="t321-hol-home hh-xscene" />
      </AttachAll>
    </>
  );
}

/* ── Course finder: snow on the map card, the swag above the cards ─────── */

export function HomeChristmasPanelDecor() {
  return (
    <div className="t321-hol-home hh-panel" aria-hidden="true">
      <SnowCap />
      <span className="hh-panel__bells">
        <Bells />
      </span>
      <Glint className="hh-glint hh-glint--p1" />
      <Glint className="hh-glint hh-glint--p2" />
    </div>
  );
}

/** The swag above the course cards, with a few gold glints. */
export function HomeChristmasListDecor() {
  return (
    <>
      <Swag scallops={2} className="hh-swag--list" />
      <div className="t321-hol-home hh-list-glints" aria-hidden="true">
        <Glint className="hh-glint hh-glint--s1" />
        <Glint className="hh-glint hh-glint--s2" />
        <Glint className="hh-glint hh-glint--s3" />
      </div>
    </>
  );
}

/** A small stack of gifts for an empty bottom corner of a section. */
export function Gifts({ side, tones }: { side: "left" | "right"; tones: [GiftTone, GiftTone, GiftTone] }) {
  return (
    <span className={`t321-hol-home hh-gifts hh-gifts--${side}`} aria-hidden="true">
      <Gift tone={tones[0]} className="hh-gifts__gift hh-gifts__gift--md" />
      <Gift tone={tones[1]} className="hh-gifts__gift hh-gifts__gift--lg" />
      <Gift tone={tones[2]} className="hh-gifts__gift hh-gifts__gift--sm" />
    </span>
  );
}

/* ── The other sections: one quiet touch each, and gold glints ─────────── */

export function HomeChristmasSections() {
  return (
    <>
      {/* Three category cards: snow on top. */}
      <AttachAll to=".v5--hol-christmas .v5-pillar">
        <SnowCap className="hh-snowcap--card" />
      </AttachAll>
      <AttachAll to=".v5--hol-christmas .v5-pillars-sec">
        <Glints at={[[14, 7, 14, 0], [22, 92, 12, -1.2]]} />
      </AttachAll>
      {/* Popular courses. */}
      <AttachAll to=".v5--hol-christmas .v5-popular">
        <Glints at={[[16, 95, 14, -1.7]]} />
        <Gifts side="right" tones={["green", "red", "ice"]} />
      </AttachAll>
      {/* Dark stats band: a string of warm lights and the most glints. */}
      <AttachAll to=".v5--hol-christmas .v5-stats">
        <Swag scallops={4} className="hh-swag--lights" />
        <Glints at={[[38, 3, 14, -0.3], [76, 92, 15, -2.1], [86, 48, 10, -1.6]]} />
      </AttachAll>
      {/* How it works: golden bells over the heading. */}
      <AttachAll to=".v5--hol-christmas .v5-how .v5-head">
        <span className="t321-hol-home hh-head-bells" aria-hidden="true">
          <Bells />
        </span>
      </AttachAll>
      <AttachAll to=".v5--hol-christmas .v5-how">
        <Glints at={[[20, 90, 14, -0.2]]} />
      </AttachAll>
      {/* Final call to action: the swag again, as a bookend. */}
      {/* A sleigh full of presents beside "Show more" under the course cards. */}
      <AttachAll to=".v5--hol-christmas .v5-explorer .v5-results__foot">
        <GiftSleigh className="t321-hol-home hh-foot-sleigh" />
      </AttachAll>
      <AttachAll to=".v5--hol-christmas .v5-final">
        <Swag scallops={3} className="hh-swag--final" />
        <Glints at={[[30, 6, 14, -0.7], [62, 94, 13, -1.9]]} />
        <Gifts side="right" tones={["ice", "red", "navy"]} />
      </AttachAll>
    </>
  );
}


/* ── Lower sections: gentle snow while the hero is out of view ──────────── */

export function HomeSnowfall() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const hero = document.querySelector(".v5--hol .v5-hero");
    if (!hero || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setOn(!e.isIntersecting));
    io.observe(hero);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`t321-hol-home hh-page${on ? " is-on" : ""}`} aria-hidden="true">
      <Flakes count={24} />
    </div>
  );
}
