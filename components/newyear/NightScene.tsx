"use client";

// The New Year night behind a hero: the New York skyline over dark water, a lit
// yacht, fireworks and a little confetti. Everything is behind the content,
// click-through and hidden from assistive tech. Used by the homepage (hero and
// closing section), /enrollment and /california-rbs — with ?event=newyear only.

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { nyImg, startConfetti, startFireworks, type Spot } from "./engine";
import "./newyear.css";

export type NightKind = "home" | "final" | "enroll" | "rbs";

const DESKTOP = 992;

// The skyline comes in four lengths (public/img/newyear/skyline-wide-N.webp):
// the same photo with N more blocks of its own buildings. `width` is the whole
// picture and `towers` where its tall part ends, both in units of --cw (the
// width of the original photo on the page).
const SKYLINES = [
  { width: 1.2935, towers: 0.885 },
  { width: 1.5515, towers: 1.143 },
  { width: 1.8735, towers: 1.465 },
  { width: 2.0855, towers: 1.677 }
];
const GLOW = 150; // .ny-warm is this much taller than the strip of water
const EDGE = 140; // the skyline starts this far left of the 1240px content column
const column = (w: number) => (w - Math.min(w, 1240)) / 2;

/** The skyline length that reaches about two thirds of the page. */
function pickSkyline(w: number, cw: number): number {
  const need = (w * 0.64 - (column(w) - EDGE)) / cw;
  let best = 0;
  SKYLINES.forEach((s, i) => {
    if (Math.abs(s.width - 0.1 - need) < Math.abs(SKYLINES[best].width - 0.1 - need)) best = i;
  });
  return best;
}

type Geometry = { w: number; h: number; cw: number; wl: number; towers: number; hero: HTMLElement };

/** Bursts over the skyline and beside the yacht. */
function citySpots({ w, h, cw, wl, towers }: Geometry): Spot[] {
  const left = column(w) - EDGE;
  const roof = h - wl;
  return [
    [left + 210, roof - cw * 0.105, cw * 0.215],
    [left + cw * 0.78, roof - cw * 0.11, cw * 0.22],
    [left + cw * (towers + 0.02), roof - cw * 0.13, cw * 0.24],
    [w * 0.82 - 118 + cw * 0.3, roof - cw * 0.17, cw * 0.27]
  ];
}

const phoneCity = (w: number, h: number): Spot[] => [
  [w * 0.24, h - 150, 132],
  [w * 0.8, h - 158, 126]
];

/** Homepage: beside the headline (never behind the words), right of the photo, over the city. */
function homeSpots(g: Geometry): Spot[] {
  const { w, h, hero } = g;
  if (w < DESKTOP) return [[w - 48, 62, 128, 58], ...phoneCity(w, h)];
  const left = column(w);
  const y = Math.min(h * 0.46, 330);
  const [near, gap, end, boat] = citySpots(g);
  const out: Spot[] = [[Math.min(w - 64, left + 1370), y, 330, 230], near];

  const lines = [...hero.querySelectorAll(".v5-h1__line")].map((n) => n.getBoundingClientRect());
  const photo = hero.querySelector(".v5-spot__stage")?.getBoundingClientRect();
  if (lines.length && photo) {
    const o = hero.getBoundingClientRect();
    const textRight = Math.max(...lines.map((r) => r.right)) - o.left;
    const textTop = Math.min(...lines.map((r) => r.top)) - o.top + 8;
    const photoLeft = photo.left - o.left;
    const at = (x: number, top: number) => ({
      x,
      top,
      clear: x > textRight ? Math.hypot(x - textRight, Math.max(0, textTop - top)) : textTop - top
    });
    // Between the headline and the photo; with no room there, above them.
    let burst = at((textRight + photoLeft) / 2 + 14, 84);
    if (textRight >= photoLeft - 60 || burst.clear < 60) burst = at(photoLeft - 34, 26);
    out.push([burst.x, burst.top, Math.max(120, Math.min(240, burst.clear * 2 - 6)), 90]);
  }
  out.push(gap, end, [Math.min(w - 84, left + 1350), y - 40, 300, 230]);
  if (left > 200) out.push([left * 0.44, y + 10, 300, 230]);
  out.push(boat);
  return out;
}

/** The checkout pages: only in the page's side margins and over the city, clear of the text and the form. */
function landingSpots(g: Geometry, pad: number): Spot[] {
  const { w, h } = g;
  if (w < DESKTOP) return [[w - 24, 22, 84, 44], ...phoneCity(w, h)];
  const [near, gap, end, boat] = citySpots(g);
  const margin = (w - Math.min(w, 1140)) / 2 + pad;
  const x = Math.min(margin * 0.36, 150);
  const size = Math.min(310, (margin - x) * 2.1);
  if (size < 120) return [near, gap, end, boat];
  return [
    [w - x, 170, size, 200],
    near,
    [x, 230, size, 200],
    gap,
    [w - x, Math.min(h * 0.55, 520), size * 0.9, 200],
    end,
    [x, Math.min(h * 0.6, 600), size * 0.9, 200],
    boat
  ];
}

const finalSpots = ({ w, h }: Geometry): Spot[] =>
  w < DESKTOP
    ? phoneCity(w, h)
    : [
        [w * 0.1, h * 0.34, 300],
        [w * 0.9, h * 0.3, 320]
      ];

const LAYOUTS: Record<NightKind, { spots: (g: Geometry) => Spot[]; quiet: string; every: number; shine: boolean }> = {
  home: { spots: homeSpots, quiet: ".v5-hero__grid-layout", every: 1500, shine: true },
  final: { spots: finalSpots, quiet: ".v5-final__inner", every: 2300, shine: false },
  enroll: { spots: (g) => landingSpots(g, 32), quiet: ".v10-wrap", every: 1700, shine: true },
  rbs: { spots: (g) => landingSpots(g, 20), quiet: ".rbs-wrap", every: 1700, shine: true }
};

export default function NightScene({ kind }: { kind: NightKind }) {
  const root = useRef<HTMLDivElement>(null);
  const city = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // null = not measured yet (server and first paint), "one" = the plain photo.
  const [skyline, setSkyline] = useState<number | "one" | null>(null);
  const [lit, setLit] = useState(false);
  const towers = useRef(SKYLINES[0].towers);

  // Which skyline: long ones on desktop, the photo alone on phones and in the closing section.
  useEffect(() => {
    const scene = root.current;
    const box = city.current;
    if (!scene || !box) return;
    let timer = 0;
    const pick = () => {
      if (kind === "final" || window.innerWidth < DESKTOP) {
        setSkyline("one");
        return;
      }
      const n = pickSkyline(scene.clientWidth, box.offsetWidth || 1);
      towers.current = SKYLINES[n].towers;
      setSkyline(n);
    };
    pick();
    const sizes = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(pick, 250);
    });
    sizes.observe(scene);
    return () => {
      window.clearTimeout(timer);
      sizes.disconnect();
    };
  }, [kind]);

  useEffect(() => {
    const scene = root.current;
    const layer = sky.current;
    const box = city.current;
    const warm = glow.current;
    const hero = scene?.parentElement;
    if (!layer || !box || !warm || !hero || !canvas.current) return;
    const layout = LAYOUTS[kind];
    const stopFireworks = startFireworks(
      layer,
      (w, h) =>
        layout.spots({
          w,
          h,
          cw: box.offsetWidth,
          wl: warm.offsetHeight - GLOW,
          towers: towers.current,
          hero
        }),
      // The far right belongs to the chat button: no light on the water there.
      { every: layout.every, shine: layout.shine ? (x, w) => w < DESKTOP || x < w - 250 : undefined }
    );
    const stopConfetti = startConfetti(canvas.current, window.innerWidth < 768 ? 7 : 16, hero.querySelector(layout.quiet));
    return () => {
      stopFireworks();
      stopConfetti();
    };
  }, [kind]);

  const wide = typeof skyline === "number";
  const src = skyline === null ? null : nyImg(wide ? `skyline-wide-${skyline}` : "skyline");

  return (
    <div
      ref={root}
      className={`ny-scene ny-scene--${kind}${lit ? " is-lit" : ""}`}
      aria-hidden="true"
      style={{ "--ny-len": wide ? SKYLINES[skyline].width : 1 } as CSSProperties}
    >
      <div ref={city} className={`ny-city${wide ? " ny-city--wide" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src && <img src={src} alt="" onLoad={() => setLit(true)} />}
        {wide && <span className="ny-shore" />}
      </div>
      <div ref={glow} className="ny-warm" />
      <div ref={sky} className="ny-fx" />
      {kind !== "final" && wide && (
        <span className="ny-yacht">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={nyImg("yacht")} alt="" />
        </span>
      )}
      <canvas ref={canvas} />
    </div>
  );
}
