"use client";

// New Year on the homepage — in season, or with ?event=newyear (HomeV5 decides
// and loads this file only then). Look only: prices, cart and checkout are untouched, and
// "Apply code" puts HOLIDAY20 in the cart the same way the Christmas bar does.
//   - default (HomeNewYear)  the offer bar above the site header and the other
//                            sections: ribbons at the page edges, the map card,
//                            fireworks on the dark bands, the closing night;
//   - HomeNewYearHero        the night scene behind the hero;
//   - HomeNewYearGreeting    "Happy New Year 2027" over the headline;
//   - HomeNewYearPanel       the gold year on the course finder's map card.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Alex_Brush } from "next/font/google";
import { useCart } from "@/components/cart/CartContext";
import { useLmsPromo } from "@/components/holiday/HolidayKit";
import { HOME_HOLIDAY_PROMO, newYearFor } from "@/components/holiday/holiday";
import { AttachAll, useTopSlot } from "@/components/v5/HomeHoliday";
import { EXPLORER_ID } from "@/components/v5/FinderContext";
import NewYearBar, { GoldPop } from "./NewYearBar";
import NightScene from "./NightScene";
import { BandFireworks, Ribbons } from "./pieces";
import { nyImg, startFireworks, type Spot } from "./engine";
import "./newyear.css";

// Lettering of the greeting over the headline; downloaded only with this file.
const script = Alex_Brush({ subsets: ["latin"], weight: "400", display: "block", preload: false });

/** The year on the balloon photo (balloons-2027.webp); any other year goes without it. */
const BALLOON_YEAR = 2027;

/* ── Bar ────────────────────────────────────────────────────────────────── */

function HomeBar() {
  const { promoCode, applyPromo } = useCart();
  const live = useLmsPromo(HOME_HOLIDAY_PROMO);
  const slot = useTopSlot();
  // Wait briefly for the promo check, so the bar appears once, complete.
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setWaited(true), 3000);
    return () => window.clearTimeout(t);
  }, []);
  if (!slot || (live === undefined && !waited)) return null;
  return createPortal(
    <NewYearBar
      live={live}
      applied={Boolean(live && promoCode.toUpperCase() === live.code.toUpperCase())}
      onApply={() => live && applyPromo(live.code)}
      ctaLabel="Find your course"
      targetId={EXPLORER_ID}
      dismissKey="t321.home.holiday.dismissed"
    />,
    slot
  );
}

/* ── Hero ───────────────────────────────────────────────────────────────── */

export function HomeNewYearHero() {
  const mark = useRef<HTMLSpanElement>(null);
  // The hero fills the first view under the bar and header, so the skyline shows
  // without scrolling: the stylesheet needs to know where the hero starts.
  useEffect(() => {
    const hero = mark.current?.parentElement;
    if (!hero) return;
    const measure = () => hero.style.setProperty("--ny-top", `${Math.round(hero.getBoundingClientRect().top + window.scrollY)}px`);
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    return () => {
      sizes.disconnect();
      hero.style.removeProperty("--ny-top");
    };
  }, []);
  return (
    <>
      <span ref={mark} hidden />
      <NightScene kind="home" />
    </>
  );
}

/**
 * The New Year moment, once: "Happy New Year" is written in gold, the old year
 * rolls over to the new one, and a firework goes off behind it. All CSS.
 */
export function HomeNewYearGreeting() {
  const year = String(newYearFor());
  const old = String(newYearFor() - 1);
  return (
    <p className="ny-hi">
      <span className="ny-hi__sr">Happy New Year {year}</span>
      <span className={`ny-hi__words ny-foil ${script.className}`} aria-hidden="true">
        Happy New Year
      </span>
      <span className="ny-hi__year" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={nyImg("firework-1")} alt="" />
        {[...year].map((digit, i) => (
          <span key={i} className={digit === old[i] ? "ny-hi__digit" : "ny-hi__digit is-rolling"}>
            {digit !== old[i] && <span className="ny-foil">{old[i]}</span>}
            <span className="ny-foil">{digit}</span>
          </span>
        ))}
      </span>
    </p>
  );
}

/* ── Course finder: the map card ────────────────────────────────────────── */

export function HomeNewYearPanel() {
  return (
    <>
      {/* Colour for the states, used by the stylesheet (fill: url(#nyStates)). */}
      <svg className="ny-defs" width="0" height="0" aria-hidden="true">
        <defs>
          <linearGradient id="nyStates" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="720">
            <stop offset="0" stopColor="#a5ecfb" />
            <stop offset="1" stopColor="#17a9d2" />
          </linearGradient>
        </defs>
      </svg>
      {newYearFor() === BALLOON_YEAR && (
        <span className="ny-year" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={nyImg("balloons-2027")} alt="" />
        </span>
      )}
    </>
  );
}

const mapSpots = (w: number, h: number): Spot[] => [
  [w * 0.88, h * 0.24, 88],
  [w * 0.46, h * 0.85, 78],
  [w * 0.09, h * 0.28, 74]
];

/**
 * On the map: small fireworks, gold paper where a state is clicked, and — once,
 * when the map comes into view — the states light up from the East Coast to the
 * West, the way New Year arrives. The map itself works exactly as before.
 */
function MapNight() {
  const layer = useRef<HTMLDivElement>(null);
  const [pop, setPop] = useState<{ n: number; x: number; y: number } | null>(null);

  useEffect(() => {
    const el = layer.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const stop = startFireworks(el, mapSpots, { every: 2800, trail: false });

    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.(".v5-map__state")) return;
      const r = box.getBoundingClientRect();
      setPop((p) => ({ n: (p?.n ?? 0) + 1, x: e.clientX - r.left, y: e.clientY - r.top }));
    };
    box.addEventListener("click", onClick);

    let watcher: IntersectionObserver | null = null;
    let timer = 0;
    let settle = 0;
    let tries = 0;
    let states: SVGElement[] = [];
    const lightUp = () => {
      states = [...box.querySelectorAll<SVGElement>(".v5-map__state.has-specific")];
      if (!states.length) {
        // The map and its course counts load a little later.
        if (tries++ < 40) timer = window.setTimeout(lightUp, 500);
        return;
      }
      box.dataset.nyDark = "1";
      watcher = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          watcher?.disconnect();
          states = [...box.querySelectorAll<SVGElement>(".v5-map__state.has-specific")];
          const m = box.getBoundingClientRect();
          states.forEach((p) => {
            const b = p.getBoundingClientRect();
            p.style.transition = `fill-opacity 0.7s ease-out ${(((m.right - b.left - b.width / 2) / m.width) * 2.1).toFixed(2)}s`;
          });
          requestAnimationFrame(() => requestAnimationFrame(() => delete box.dataset.nyDark));
          settle = window.setTimeout(() => states.forEach((p) => (p.style.transition = "")), 3200);
        },
        { threshold: 0.5 }
      );
      watcher.observe(box);
    };
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) lightUp();

    return () => {
      stop();
      box.removeEventListener("click", onClick);
      window.clearTimeout(timer);
      window.clearTimeout(settle);
      watcher?.disconnect();
      delete box.dataset.nyDark;
      states.forEach((p) => (p.style.transition = ""));
    };
  }, []);

  return (
    <>
      <div ref={layer} className="ny-fx" aria-hidden="true" />
      {pop && <GoldPop key={pop.n} x={pop.x} y={pop.y} />}
    </>
  );
}

/* ── The other sections ─────────────────────────────────────────────────── */

// On the dark team section: around the dashboard and clear of the list.
const teamSpots = (w: number, h: number): Spot[] =>
  window.innerWidth >= 992
    ? [
        [w * 0.965, h * 0.13, 340],
        [w * 0.485, h * 0.1, 230],
        [w * 0.955, h * 0.9, 280]
      ]
    : [
        [w * 0.9, h * 0.05, 210],
        [w * 0.06, h * 0.52, 180]
      ];

/**
 * Like AttachAll, but as the section's first child: painted under the content
 * without a stacking context. The quotes open their full-screen dialog from
 * inside the section, and a stacking context would trap it under the header.
 */
function AttachFirst({ to, children }: { to: string; children: ReactNode }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    const section = document.querySelector(to);
    if (!section) return;
    const el = document.createElement("div");
    section.prepend(el);
    setHost(el);
    return () => {
      setHost(null);
      el.remove();
    };
  }, [to]);
  return host && createPortal(children, host);
}

export default function HomeNewYear() {
  return (
    <>
      <HomeBar />
      <AttachAll to=".v5--ny :is(.v5-pillars-sec, .v5-how)">
        <Ribbons />
      </AttachAll>
      <AttachAll to=".v5--ny .v5-explorer">
        <Ribbons look="flip" />
      </AttachAll>
      <AttachAll to=".v5--ny .v5-popular">
        <Ribbons look="corner" />
      </AttachAll>
      <AttachAll to=".v5--ny .v5-roles">
        <Ribbons />
      </AttachAll>
      <AttachFirst to=".v5--ny .v5-quotes">
        <Ribbons look="flip" />
      </AttachFirst>
      <AttachAll to=".v5--ny .v5-faq">
        <Ribbons look="ends" />
      </AttachAll>
      <AttachAll to=".v5--ny .v5-teams">
        <BandFireworks spots={teamSpots} />
      </AttachAll>
      <AttachAll to=".v5--ny .v5-statepanel__map">
        <MapNight />
      </AttachAll>
      <AttachAll to=".v5--ny .v5-stats">
        <BandFireworks />
      </AttachAll>
      <AttachAll to=".v5--ny .v5-final">
        <NightScene kind="final" />
      </AttachAll>
    </>
  );
}
