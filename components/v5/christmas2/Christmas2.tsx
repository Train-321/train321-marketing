"use client";

// ?event=christmas2 — the daylight, American front-porch Christmas for the
// homepage (see ./event.ts). Pieces:
//   - C2Bar        the offer bar above the site header: navy with a red-and-
//                  white stripe, a little wreath, the HOLIDAY20 code with
//                  "Apply code" (sparkles, a short pause, then the courses)
//   - C2HeroDecor  behind the hero: winter-white sky, the gold sleigh and
//                  reindeer crossing it, soft snow, a
//                  snow drift with a cardinal, and the tree + sleigh of gifts
//                  in the bottom-right corner; on the photo, an evergreen
//                  garland with warm lights along its top and right edge
//   - C2SaleCard   the same offer above the course cards
//   - C2PanelDecor snow, a garland and gold sparkles on the map card
//   - C2Sections   one touch on every other section (holly, ornaments,
//                  garlands, bells, wreath, cardinal), snow on the
//                  category cards, presents at the
//                  bottom of "What we do", a gift sleigh with gold
//                  reindeer beside "Show more", and soft snow falling down
//                  the page once the hero has scrolled away
// The offer shows only while HOLIDAY20 is live in LMS → Promo Codes, so a dead
// code is never advertised. Cart and checkout are the same as always.

import { useEffect, useId, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useCart } from "@/components/cart/CartContext";
import { scrollToId, useLmsPromo } from "@/components/holiday/HolidayKit";
import { HOME_HOLIDAY_PROMO } from "@/components/holiday/holiday";
import { EXPLORER_ID } from "../FinderContext";
import { AttachAll, NightSleigh, SnowCap, SparkPop } from "../HomeHoliday";
import { Bells, ChristmasScene, GiftBunch, GiftSleigh } from "../christmas/ChristmasArt";
import "./christmas2.css";

const css = (v: Record<string, string | number>) => v as CSSProperties;
const r1 = (n: number) => Math.round(n * 10) / 10;

/* ── Wreath (bar + sale card) ───────────────────────────────────────────── */

const WREATH_TONES = ["#1d5a3c", "#2a7a52", "#3f9467"];
// Needles round a ring, grouped by tone into three paths.
const WREATH_NEEDLES = (() => {
  const out = ["", "", ""];
  for (let i = 0; i < 54; i++) {
    const a = (i / 54) * Math.PI * 2;
    const rad = 20 + (((i * 7) % 5) - 2) * 0.9;
    const cx = 32 + Math.cos(a) * rad;
    const cy = 31 + Math.sin(a) * rad;
    for (let k = 0; k < 3; k++) {
      const b = a + Math.PI / 2 + (((i * 31 + k * 67) % 120) - 60) * (Math.PI / 180);
      const len = 5 + ((i + k) % 3);
      out[k] += `M${r1(cx)} ${r1(cy)}l${r1(Math.cos(b) * len)} ${r1(Math.sin(b) * len)}`;
    }
  }
  return out;
})();
const WREATH_BERRIES: Array<[number, number]> = [[14, 22], [20, 13], [44, 12], [51, 24], [50, 40], [13, 40]];

export function Wreath({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {WREATH_NEEDLES.map((d, i) => (
        <path key={i} d={d} stroke={WREATH_TONES[i]} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      ))}
      {WREATH_BERRIES.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="2.6" fill="#c8102e" />
          <circle cx={x - 0.8} cy={y - 0.9} r="0.8" fill="#fff" opacity="0.7" />
        </g>
      ))}
      <circle cx="32" cy="10" r="2.4" fill="#e9b84a" />
      <circle cx="31.2" cy="9.2" r="0.7" fill="#fff" opacity="0.8" />
      {/* red bow at the bottom */}
      <path d="M32 50l-7 11 3-0.4 1.6 2.6 4-12z" fill="#9e0c25" />
      <path d="M32 50l7 11-3-0.4-1.6 2.6-4-12z" fill="#9e0c25" />
      <path d="M32 50c-6-8-15-6-13 1 1 4 8 3 13-1z" fill="#d4213d" />
      <path d="M32 50c6-8 15-6 13 1-1 4-8 3-13-1z" fill="#c8102e" />
      <circle cx="32" cy="50" r="3" fill="#8f0c22" />
    </svg>
  );
}

/* ── Cardinal (the hero's snow drift) ──────────────────────────────────── */

function Cardinal({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 52" aria-hidden="true" focusable="false">
      {/* tail */}
      <path d="M14 32L1 44l4 1-2 4 15-12z" fill="#8f0c22" />
      {/* body */}
      <path d="M12 30c2-12 14-19 26-16 9 2 13 9 12 16-2 9-12 14-22 13-9-1-17-5-16-13z" fill="#c8102e" />
      {/* wing */}
      <path d="M18 27c6-6 17-6 22 1-5 5-15 8-22 5z" fill="#9e0c25" />
      <path d="M22 29c4-2 10-2 14 1" stroke="#7a0a1c" strokeWidth="1" fill="none" strokeLinecap="round" />
      {/* head, crest */}
      <path d="M38 15c0-6 3-11 7-13-1 3 0 5 2 6 4 1 8 4 8 9-4 3-12 3-17-2z" fill="#d4213d" />
      {/* black mask and beak */}
      <path d="M46 13c3 0 6 2 7 5-2 3-6 4-9 2-1-3 0-6 2-7z" fill="#1a1416" />
      <path d="M52 15l8 3-8 3z" fill="#f08a2b" />
      <circle cx="48.6" cy="14.4" r="1.1" fill="#fff" opacity="0.9" />
      {/* feet on the snow */}
      <path d="M28 43v5M34 43v5M26 48h5M32 48h5" stroke="#5a3a1e" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/* ── Garland: one swag as an image, tiled across the top of the hero ────── */

const GARLAND_BG = (() => {
  // Swag 300 × 44: the curve y = 8 + 72·t(1−t) (lowest, 26, in the middle).
  const W = 300;
  const y = (t: number) => 8 + 72 * t * (1 - t);
  const tones = ["#1d5a3c", "#2a7a52", "#3f9467"];
  const paths = ["", "", ""];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const x = W * t;
    const cy = y(t);
    for (let k = 0; k < 6; k++) {
      const a = (((i * 37 + k * 61) % 360) * Math.PI) / 180;
      const len = 5 + ((i * (k + 1)) % 4);
      const jy = (((i * 13 + k * 7) % 11) - 5) * 0.8;
      paths[k % 3] += `M${r1(x)} ${r1(cy + jy)}l${r1(Math.cos(a) * len)} ${r1(Math.sin(a) * len * 0.8)}`;
    }
  }
  const bow = (cx: number, cy: number) =>
    `<path d="M${cx} ${cy}l-6 12 3-.5 1.5 2.5 3.5-13zM${cx} ${cy}l6 12-3-.5-1.5 2.5-3.5-13z" fill="#9e0c25"/>` +
    `<path d="M${cx} ${cy}c-7-8-16-5-13 2 2 4 8 2 13-2z" fill="#d4213d"/>` +
    `<path d="M${cx} ${cy}c7-8 16-5 13 2-2 4-8 2-13-2z" fill="#c8102e"/>` +
    `<circle cx="${cx}" cy="${cy}" r="3" fill="#8f0c22"/>`;
  const bulbs = [0.14, 0.32, 0.5, 0.68, 0.86]
    .map((t, i) => {
      const bx = r1(W * t);
      const by = r1(y(t) + 7);
      return `<g class="b b${i}"><circle cx="${bx}" cy="${by}" r="6" fill="url(#g)"/><circle cx="${bx}" cy="${by}" r="2.1" fill="${i % 2 ? "#fff6dc" : "#ffd36b"}"/></g>`;
    })
    .join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 44" width="${W}" height="44">` +
    `<style>.b{animation:tw 2.4s ease-in-out infinite alternate}.b1{animation-delay:-.8s}.b2{animation-delay:-1.6s}.b3{animation-delay:-.4s}.b4{animation-delay:-1.2s}@keyframes tw{from{opacity:.5}to{opacity:1}}</style>` +
    `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff1c4"/><stop offset=".4" stop-color="#ffd56b" stop-opacity=".6"/><stop offset="1" stop-color="#ffd56b" stop-opacity="0"/></radialGradient></defs>` +
    `<path d="M0 13Q150 85 300 13" fill="none" stroke="#3b2a10" stroke-width=".8" opacity=".55"/>` +
    paths.map((d, i) => `<path d="${d}" stroke="${tones[i]}" stroke-width="2" stroke-linecap="round" fill="none"/>`).join("") +
    bulbs +
    bow(0, 9) +
    bow(W, 9) +
    `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

// The same garland hanging straight down (for the photo's right edge): a
// 44 × 180 tile repeated down the edge, warm lights alternating sides.
const GARLAND_V_BG = (() => {
  const H = 180;
  const tones = ["#1d5a3c", "#2a7a52", "#3f9467"];
  const paths = ["", "", ""];
  for (let i = 0; i <= 44; i++) {
    const yy = (H * i) / 44;
    const x = 22 + Math.sin(i * 0.9) * 1.5;
    for (let k = 0; k < 6; k++) {
      const a = (((i * 37 + k * 61) % 360) * Math.PI) / 180;
      const len = 5 + ((i * (k + 1)) % 4);
      const jx = (((i * 13 + k * 7) % 11) - 5) * 0.8;
      paths[k % 3] += `M${r1(x + jx)} ${r1(yy)}l${r1(Math.cos(a) * len * 0.8)} ${r1(Math.sin(a) * len)}`;
    }
  }
  const bulbs = [22, 67, 112, 157]
    .map((by, i) => {
      const bx = i % 2 ? 31 : 13;
      return `<g class="b b${i}"><circle cx="${bx}" cy="${by}" r="6" fill="url(#g)"/><circle cx="${bx}" cy="${by}" r="2.1" fill="${i % 2 ? "#fff6dc" : "#ffd36b"}"/></g>`;
    })
    .join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 ${H}" width="44" height="${H}">` +
    `<style>.b{animation:tw 2.4s ease-in-out infinite alternate}.b1{animation-delay:-.8s}.b2{animation-delay:-1.6s}.b3{animation-delay:-.4s}@keyframes tw{from{opacity:.5}to{opacity:1}}</style>` +
    `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff1c4"/><stop offset=".4" stop-color="#ffd56b" stop-opacity=".6"/><stop offset="1" stop-color="#ffd56b" stop-opacity="0"/></radialGradient></defs>` +
    paths.map((d, i) => `<path d="${d}" stroke="${tones[i]}" stroke-width="2" stroke-linecap="round" fill="none"/>`).join("") +
    bulbs +
    `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
})();

/** A big red bow for the photo's top-right corner, where the garland turns down. */
function Bow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 60 56" aria-hidden="true" focusable="false">
      <path d="M30 22l-11 28 5-1 3 5 6-31z" fill="#9e0c25" />
      <path d="M30 22l11 28-5-1-3 5-6-31z" fill="#8f0c22" />
      <path d="M30 22C20 6 2 8 6 22c3 9 15 7 24 0z" fill="#d4213d" />
      <path d="M30 22C40 6 58 8 54 22c-3 9-15 7-24 0z" fill="#c8102e" />
      <path d="M12 17c4-4 10-3 14 2" stroke="#ff8a98" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="30" cy="22" rx="5" ry="5.5" fill="#a50d27" />
    </svg>
  );
}

/** Twinkling gold sparkles at fixed spots ([left %, top %, size px]). */
function Sparks({ at, className = "" }: { at: Array<[number, number, number]>; className?: string }) {
  return (
    <>
      {at.map(([x, y, s], i) => (
        <svg
          key={i}
          className={`v5-c2-spark ${className}`}
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          style={css({ left: `${x}%`, top: `${y}%`, width: `${s}px`, height: `${s}px`, animationDelay: `${-((i * 0.83) % 3)}s` })}
        >
          <path d="M12 0C12.8 7.6 16.4 11.2 24 12C16.4 12.8 12.8 16.4 12 24C11.2 16.4 7.6 12.8 0 12C7.6 11.2 11.2 7.6 12 0Z" />
        </svg>
      ))}
    </>
  );
}

/* ── Hero decoration ────────────────────────────────────────────────────── */

// Fixed values (server and browser agree): soft flakes in three sizes.
const FLAKES = Array.from({ length: 40 }, (_, i) => ({
  i,
  x: (i * 37.7 + 4) % 100,
  s: [3.5, 5, 7][i % 3],
  dur: 11 + ((i * 7) % 9),
  delay: -((i * 1.37) % 18),
  drift: ((i % 5) - 2) * 14
}));

export function C2HeroDecor() {
  return (
    <>
      <div className="v5-c2-decor" aria-hidden="true">
        <span className="v5-c2-glow" />
        {/* Santa's sleigh with gold reindeer and sparkles, crossing the sky */}
        <NightSleigh />
        {FLAKES.map((f) => (
          <span
            key={f.i}
            className="v5-c2-flake"
            style={css({
              left: `${f.x}%`,
              width: `${f.s}px`,
              height: `${f.s}px`,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
              "--c2-drift": `${f.drift}px`
            })}
          />
        ))}
        <svg className="v5-c2-drift" viewBox="0 0 1000 120" preserveAspectRatio="none">
          <path d="M0 70C120 40 230 52 330 64C450 78 560 40 690 46C810 52 900 72 1000 58V120H0Z" fill="#e3ecf7" />
          <path d="M0 92C150 70 300 82 450 90C600 98 760 72 1000 84V120H0Z" fill="#ffffff" />
        </svg>
        <Cardinal className="v5-c2-cardinal" />
        <Sparks at={[[9, 16, 16], [44, 9, 12], [54, 46, 14], [4, 62, 11], [37, 84, 12], [93, 12, 15], [61, 6, 10], [24, 4, 10]]} />
      </div>
      {/* On the photo: the garland along its top and down its right side, a bow
          at the corner; and the tree with the sleigh of gifts, bottom-right. */}
      <AttachAll to=".v5--c2 .v5-hero__visual">
        <span className="v5-c2-photo-garland" aria-hidden="true">
          <span className="v5-c2-photo-garland__top" style={{ backgroundImage: GARLAND_BG }} />
          <span className="v5-c2-photo-garland__side" style={{ backgroundImage: GARLAND_V_BG }} />
          <Bow className="v5-c2-photo-garland__bow" />
          {PHOTO_HANGS.map(([x, len, kind, size], i) => (
            <span
              key={i}
              className="v5-c2-hang v5-c2-hang--photo"
              style={css({ left: `${x}%`, "--c2-len": `${len}px`, animationDelay: `${-((i * 0.9) % 3)}s` })}
            >
              <Hang kind={kind} size={size} />
            </span>
          ))}
          <Sparks at={[[22, -5, 14], [58, -6, 12], [86, -4, 10], [103, 26, 13], [102, 52, 11]]} className="v5-c2-spark--front" />
        </span>
        <ChristmasScene className="t321-hol-home hh-xscene v5-c2-scene" />
      </AttachAll>
    </>
  );
}

/* ── Offer: shared ticket (code + Apply) ────────────────────────────────── */

function Ticket({ code, scroll, className }: { code: string; scroll: boolean; className: string }) {
  const { promoCode, applyPromo } = useCart();
  const [burst, setBurst] = useState(0);
  const applied = promoCode.toUpperCase() === code.toUpperCase();
  return (
    <div className={`v5-c2-ticket ${className}${applied ? " is-applied" : ""}`}>
      <span className="v5-c2-ticket__code">{code}</span>
      {applied ? (
        <span className="v5-c2-ticket__btn v5-c2-ticket__btn--done" role="status">
          <i className="fas fa-check" aria-hidden="true" /> Applied
        </span>
      ) : (
        <button
          type="button"
          className="v5-c2-ticket__btn"
          aria-label={`Apply code ${code}`}
          onClick={() => {
            applyPromo(code);
            setBurst((n) => n + 1);
            // let the sparkles and "Applied" show for a moment, then go to the courses
            if (scroll) window.setTimeout(() => scrollToId(EXPLORER_ID), 1800);
          }}
        >
          Apply code
        </button>
      )}
      <SparkPop burst={burst} />
    </div>
  );
}

/* ── Bar (above the site header) ────────────────────────────────────────── */

const DISMISS_KEY = "t321.home.christmas2.dismissed";

/** A slot just above the site header while the bar is shown; removed on the way out. */
function useTopSlot(): HTMLElement | null {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const header = document.querySelector(".t321-mkt-header");
    const el = document.createElement("div");
    el.className = "t321-hol-topslot";
    if (header?.parentNode) header.parentNode.insertBefore(el, header);
    else document.querySelector("#main")?.prepend(el);
    setSlot(el);
    return () => el.remove();
  }, []);
  return slot;
}

// Gold sparkles twinkling across the bar: [left %, top %, size px].
const BAR_SPARKS: Array<[number, number, number]> = [
  [3, 30, 8], [8, 70, 6], [15, 25, 7], [52, 68, 6], [57, 28, 9], [63, 72, 6], [68, 35, 7], [73, 66, 8], [79, 26, 6], [86, 70, 7], [96, 40, 6]
];

export function C2Bar() {
  const live = useLmsPromo(HOME_HOLIDAY_PROMO);
  const slot = useTopSlot();
  const [dismissed, setDismissed] = useState(false);
  // Wait briefly for the promo check so the bar appears once, complete — but
  // never more than 3s, in case the LMS is slow.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY)) setDismissed(true);
    } catch {
      /* storage unavailable — show the bar */
    }
    const t = window.setTimeout(() => setWaited(true), 3000);
    return () => window.clearTimeout(t);
  }, []);
  if (!slot || dismissed || (live === undefined && !waited)) return null;

  return createPortal(
    <div className="v5-c2-bar" role="region" aria-label="Holiday offer">
      <span className="v5-c2-bar__sparks" aria-hidden="true">
        {BAR_SPARKS.map(([x, y, s], i) => (
          <svg key={i} viewBox="0 0 24 24" style={css({ left: `${x}%`, top: `${y}%`, width: `${s}px`, height: `${s}px`, animationDelay: `${-((i * 0.61) % 2.6)}s` })}>
            <path d="M12 0C12.8 7.6 16.4 11.2 24 12C16.4 12.8 12.8 16.4 12 24C11.2 16.4 7.6 12.8 0 12C7.6 11.2 11.2 7.6 12 0Z" />
          </svg>
        ))}
      </span>
      <div className="v5-c2-bar__inner">
        <Wreath className="v5-c2-bar__wreath" />
        <span className="v5-c2-bar__eyebrow">Happy Holidays</span>
        {live ? (
          <>
            <span className="v5-c2-bar__deal">
              <strong>{live.offer}</strong>
              {live.rest}
            </span>
            <Ticket code={live.code} scroll className="v5-c2-ticket--bar" />
          </>
        ) : (
          <>
            <span className="v5-c2-bar__deal">Season&rsquo;s greetings from coast to coast.</span>
            <button type="button" className="v5-c2-bar__cta" onClick={() => scrollToId(EXPLORER_ID)}>
              Find your course <i className="fas fa-arrow-right" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      <span className="v5-c2-bar__stars" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <svg key={i} viewBox="0 0 24 24" className={`v5-c2-bar__star v5-c2-bar__star--${i}`}>
            <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" />
          </svg>
        ))}
      </span>
      <button
        type="button"
        className="v5-c2-bar__close"
        aria-label="Dismiss holiday message"
        onClick={() => {
          setDismissed(true);
          try {
            window.sessionStorage.setItem(DISMISS_KEY, "1");
          } catch {
            /* ignore */
          }
        }}
      >
        <i className="fas fa-times" aria-hidden="true" />
      </button>
    </div>,
    slot
  );
}

/* ── Sale card above the course cards ───────────────────────────────────── */

export function C2SaleCard() {
  const live = useLmsPromo(HOME_HOLIDAY_PROMO);
  if (!live) return null;
  return (
    <aside className="v5-c2-sale" aria-label="Holiday sale">
      <div className="v5-c2-sale__head">
        <Wreath className="v5-c2-sale__icon" />
        <div>
          <p className="v5-c2-sale__title">Holiday Sale</p>
          <p className="v5-c2-sale__deal">
            <strong>{live.offer}</strong> {live.rest.trim()}
          </p>
        </div>
      </div>
      <Ticket code={live.code} scroll={false} className="v5-c2-ticket--card" />
    </aside>
  );
}

/* ── Map card: snow and a garland along its top, hanging ornaments, sparkles ── */

// Ornaments hanging from the garland: [left %, string px, kind, size px].
const HANGS: Array<[number, number, "red" | "gold" | "green" | "star", number]> = [
  [12, 34, "red", 18], [27, 58, "gold", 15], [44, 28, "star", 18], [61, 50, "green", 16], [77, 36, "gold", 17], [90, 62, "red", 14]
];
const BAUBLE: Record<string, [string, string, string]> = {
  red: ["#ff8a91", "#d4213d", "#86091c"],
  gold: ["#fff4c4", "#e9b84a", "#94640f"],
  green: ["#8fe0b4", "#2a8a5a", "#0c4a2f"]
};

// On the photo, from its garland: kept to the sides, clear of the people.
const PHOTO_HANGS: Array<[number, number, "red" | "gold" | "green" | "star", number]> = [
  [7, 22, "red", 20], [17, 44, "star", 18], [27, 26, "gold", 16], [74, 30, "green", 17], [84, 50, "gold", 19], [93, 24, "red", 15]
];

function Hang({ kind, size }: { kind: "red" | "gold" | "green" | "star"; size: number }) {
  const gid = "c2h" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  if (kind === "star") {
    return (
      <svg viewBox="0 0 24 26" width={size} height={(size * 26) / 24} className="v5-c2-hang__star">
        <circle cx="12" cy="2.4" r="1.8" fill="none" stroke="#c99a35" strokeWidth="1" />
        <path d="M12 4.5l2.6 5.6 6.1.7-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.6-4.1 6.1-.7z" fill={`url(#${gid})`} />
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff4c4" />
            <stop offset="0.5" stopColor="#f0c75e" />
            <stop offset="1" stopColor="#c48d26" />
          </linearGradient>
        </defs>
      </svg>
    );
  }
  const [hi, mid, lo] = BAUBLE[kind];
  return (
    <svg viewBox="0 0 24 31" width={size} height={(size * 31) / 24}>
      <defs>
        <radialGradient id={gid} cx="0.34" cy="0.32" r="0.78">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.48" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
        <linearGradient id={gid + "c"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b07a1c" />
          <stop offset="0.5" stopColor="#fff0b8" />
          <stop offset="1" stopColor="#b07a1c" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="2.2" r="1.7" fill="none" stroke="#c99a35" strokeWidth="1" />
      <rect x="8.6" y="3.6" width="6.8" height="4.4" rx="1" fill={`url(#${gid}c)`} />
      <circle cx="12" cy="19" r="11" fill={`url(#${gid})`} />
      {kind !== "gold" && <path d="M1.6 19.5Q12 23.5 22.4 19.5" stroke="#f0c75e" strokeWidth="1.3" fill="none" opacity="0.9" />}
      <ellipse cx="8.2" cy="14.2" rx="3.2" ry="2.1" transform="rotate(-25 8.2 14.2)" fill="#fff" opacity="0.6" />
      <circle cx="15.5" cy="25" r="1" fill="#fff" opacity="0.35" />
    </svg>
  );
}

export function C2PanelDecor() {
  return (
    <div className="t321-hol-home hh-panel" aria-hidden="true">
      <SnowCap />
      {HANGS.map(([x, len, kind, size], i) => (
        <span
          key={i}
          className="v5-c2-hang"
          style={css({ left: `${x}%`, "--c2-len": `${len}px`, animationDelay: `${-((i * 0.7) % 3)}s` })}
        >
          <Hang kind={kind} size={size} />
        </span>
      ))}
      <div className="v5-c2-panel-garland" style={{ backgroundImage: GARLAND_BG }} />
      <Sparks at={[[4, 2, 14], [33, -2, 11], [66, 1, 13], [94, 3, 12], [96, 34, 11], [3, 40, 12]]} className="v5-c2-spark--front" />
    </div>
  );
}

/** Just the hanging ornaments, for the night Christmas map card (?event=christmas):
 *  kept right of its bells, which stay as they are. */
const NIGHT_HANGS: Array<[number, number, "red" | "gold" | "green" | "star", number]> = [
  [26, 34, "red", 18], [39, 56, "gold", 15], [53, 28, "star", 18], [66, 48, "green", 16], [79, 34, "gold", 17], [91, 58, "red", 14]
];
export function C2PanelHangs() {
  return (
    <div className="t321-hol-home hh-panel" aria-hidden="true">
      {NIGHT_HANGS.map(([x, len, kind, size], i) => (
        <span
          key={i}
          className="v5-c2-hang"
          style={css({ left: `${x}%`, "--c2-len": `${len}px`, animationDelay: `${-((i * 0.7) % 3)}s` })}
        >
          <Hang kind={kind} size={size} />
        </span>
      ))}
    </div>
  );
}

/* ── Gift sleigh with gold reindeer (beside "Show more") ────────────────── */

/** A gold reindeer in mid-leap, facing left. */
function GoldDeer({ x, y, delay }: { x: number; y: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(-1 1)`}>
      <g className="v5-c2-deer" style={{ animationDelay: `${delay}s` }}>
        <ellipse cx="22" cy="24" rx="14" ry="6.2" />
        <path d="M29 21L38 8L44 11L36 26Z" />
        <ellipse cx="44" cy="9.5" rx="6" ry="3.4" transform="rotate(-14 44 9.5)" />
        <circle cx="8.5" cy="20.5" r="2.6" />
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path strokeWidth="1.5" d="M40.5 7L38 -2M39.2 2.5L35 1M42.5 6.5L46 -2M44.3 2L48.5 1" />
          <path strokeWidth="2.6" d="M33 27L43 32L48 30M30 28L38 36L43 36M12 27L3 31L0 36M15 28L8 35L4 39" />
        </g>
      </g>
    </g>
  );
}

function DeerTeam() {
  return (
    <svg className="v5-c2-team__deer" viewBox="-4 -10 132 56" aria-hidden="true" focusable="false">
      {/* gold reins from the team back to the sleigh */}
      <path d="M40 24L84 26L128 34M92 28L128 34" fill="none" stroke="#d9a12e" strokeWidth="1.2" />
      <GoldDeer x={50} y={0} delay={0} />
      <GoldDeer x={100} y={4} delay={-0.45} />
      {[[2, 0, 4], [30, -6, 3], [64, 40, 3.5], [112, -4, 3]].map(([x, y, r], i) => (
        <path key={i} className="v5-c2-team__spark" d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} style={{ animationDelay: `${-i * 0.35}s` }} />
      ))}
    </svg>
  );
}

/** A holly sprig: three leaves and red berries. */
function Holly({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 40" aria-hidden="true" focusable="false">
      <path d="M32 22C24 12 10 12 3 18c6 0 8 6 14 5-1 5 4 7 15-1z" fill="#1f7a4d" />
      <path d="M32 22C40 12 54 12 61 18c-6 0-8 6-14 5 1 5-4 7-15-1z" fill="#2c9a68" />
      <path d="M32 22C30 12 34 3 41 0c-1 6 4 8 2 13 5 1 4 6-11 9z" fill="#237f52" />
      <path d="M6 18Q19 18 32 22M58 18Q45 18 32 22" stroke="#145236" strokeWidth="0.9" fill="none" />
      <circle cx="28" cy="24" r="4" fill="#c8102e" />
      <circle cx="35.5" cy="25" r="4" fill="#b81d33" />
      <circle cx="31.5" cy="18.5" r="4" fill="#e0283f" />
      <circle cx="30" cy="17" r="1.2" fill="#fff" opacity="0.7" />
    </svg>
  );
}

/** A short row of ornaments hanging from the top of a section. */
function HangRow({ at, className }: { at: Array<[number, number, "red" | "gold" | "green" | "star", number]>; className: string }) {
  return (
    <span className={`v5-c2-hangrow ${className}`} aria-hidden="true">
      {at.map(([x, len, kind, size], i) => (
        <span key={i} className="v5-c2-hang" style={css({ left: `${x}%`, "--c2-len": `${len}px`, animationDelay: `${-((i * 0.8) % 3)}s` })}>
          <Hang kind={kind} size={size} />
        </span>
      ))}
    </span>
  );
}

/* ── The other sections ─────────────────────────────────────────────────── */

export function C2Sections() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const hero = document.querySelector(".v5--c2 .v5-hero");
    if (!hero || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setOn(!e.isIntersecting));
    io.observe(hero);
    return () => io.disconnect();
  }, []);
  return (
    <>
      {/* The three category cards: snow on top. */}
      <AttachAll to=".v5--c2 .v5-pillar">
        <SnowCap className="hh-snowcap--card" />
      </AttachAll>
      {/* "What we do": a bunch of presents at the bottom, under the last card. */}
      <AttachAll to=".v5--c2 .v5-pillars-sec">
        <GiftBunch className="v5-c2-bunch" />
      </AttachAll>
      {/* One quiet touch on each of the other sections. */}
      <AttachAll to=".v5--c2 .v5-trust">
        <Holly className="v5-c2-sec v5-c2-trust-holly" />
      </AttachAll>
      <AttachAll to=".v5--c2 .v5-popular">
        <HangRow className="v5-c2-sec v5-c2-popular-hangs" at={[[12, 26, "red", 20], [42, 52, "star", 18], [72, 34, "gold", 18]]} />
      </AttachAll>
      <AttachAll to=".v5--c2 .v5-stats">
        <span className="v5-c2-sec v5-c2-stats-garland" style={{ backgroundImage: GARLAND_BG }} aria-hidden="true" />
        <span className="v5-c2-sec v5-c2-stats-sparks" aria-hidden="true">
          <Sparks at={[[8, 30, 14], [22, 70, 10], [78, 24, 12], [92, 64, 14], [50, 88, 10]]} />
        </span>
      </AttachAll>
      <AttachAll to=".v5--c2 .v5-roles">
        <span className="v5-c2-sec v5-c2-roles-bells" aria-hidden="true">
          <Bells />
        </span>
      </AttachAll>
      <AttachAll to=".v5--c2 .v5-teams">
        <Wreath className="v5-c2-sec v5-c2-teams-wreath" />
      </AttachAll>
      <AttachAll to=".v5--c2 .v5-how">
        <Cardinal className="v5-c2-sec v5-c2-how-cardinal" />
        <Holly className="v5-c2-sec v5-c2-how-holly" />
      </AttachAll>
      <AttachAll to=".v5--c2 .v5-quotes">
        <span className="v5-c2-sec v5-c2-quotes-bells" aria-hidden="true">
          <Bells />
        </span>
      </AttachAll>
      <AttachAll to=".v5--c2 .v5-faq">
        <HangRow className="v5-c2-sec v5-c2-faq-hangs" at={[[14, 30, "green", 18], [46, 50, "gold", 20], [78, 24, "red", 17]]} />
      </AttachAll>
      <AttachAll to=".v5--c2 .v5-final">
        <span className="v5-c2-sec v5-c2-final-garland" style={{ backgroundImage: GARLAND_BG }} aria-hidden="true" />
        <GiftBunch className="v5-c2-sec v5-c2-final-gifts" />
      </AttachAll>
      {/* Beside "Show more": the sleigh of gifts and its gold reindeer, on a diagonal. */}
      <AttachAll to=".v5--c2 .v5-explorer .v5-results__foot">
        <span className="v5-c2-team" aria-hidden="true">
          <DeerTeam />
          <GiftSleigh className="v5-c2-team__sleigh" />
        </span>
      </AttachAll>
      {/* Soft snow down the page while the hero is out of view. */}
      <div className={`v5-c2-page${on ? " is-on" : ""}`} aria-hidden="true">
        {FLAKES.slice(0, 30).map((f) => (
          <span
            key={f.i}
            className="v5-c2-flake"
            style={css({
              left: `${f.x}%`,
              width: `${f.s}px`,
              height: `${f.s}px`,
              animationDuration: `${f.dur + 4}s`,
              animationDelay: `${f.delay}s`,
              "--c2-drift": `${f.drift}px`
            })}
          />
        ))}
      </div>
    </>
  );
}
