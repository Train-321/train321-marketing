"use client";

// Christmas / New Year look — the parts shared by the homepage (v5) and the
// California RBS page. Shown when the link has ?event=christmas or
// ?event=newyear, and on "/" while the homepage switch is on (holiday.ts);
// otherwise nothing here renders. Look only:
// prices, cart, checkout and payment are untouched.
//   - HolidayBar         greeting + live countdown; while the page's promo is
//                        live in the LMS, the offer and the code on a ticket
//                        ("Apply code"), like the Thanksgiving bar; otherwise
//                        a plain button (scroll to courses / checkout);
//   - HolidayHeroDecor   string lights along the hero's top, soft snow
//                        (Christmas) or gold confetti + sparkles (New Year);
//   - HolidayPageFlakes  faint flakes / confetti while reading lower down —
//                        off whenever a watched area (hero, checkout) shows.
// All decoration is click-through and hidden from assistive tech; motion
// stops under prefers-reduced-motion (holiday.css).

import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { holidayFromParam, holidayTarget, homeDefaultHoliday, type RbsHoliday } from "./holiday";
import "./holiday.css";

export const holCss = (v: Record<string, string | number>) => v as CSSProperties;
const pad = (n: number) => String(n).padStart(2, "0");

/* ── Switch ─────────────────────────────────────────────────────────────── */

/**
 * ?event=christmas|newyear in the browser URL (after mount; `initial` before).
 * `forced` (the homepage at "/"): with no ?event= at all, the homepage's
 * default look (homeDefaultHoliday). Any ?event= in the link always wins.
 * `initial`: the look the server already rendered, so the page doesn't change
 * in front of the visitor.
 */
export function useHolidayParam(forced = false, initial: RbsHoliday | null = null): RbsHoliday | null {
  const [kind, setKind] = useState<RbsHoliday | null>(initial);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("event");
    setKind(raw === null && forced ? homeDefaultHoliday() : holidayFromParam(raw));
  }, [forced]);
  return kind;
}

/**
 * A promo code as the LMS defines it right now (via /api/promo), for a bar
 * that advertises it: { code, offer: "20% off", rest: " every course" }.
 * undefined = asking / LMS unreachable, null = unknown, off or expired — so
 * a dead code is never shown.
 */
export type LmsPromo = { code: string; offer: string; rest: string };

// One request per code per page view, shared by everything that shows it
// (the top bar and the hero line ask for the same code).
const promoRequests = new Map<string, Promise<LmsPromo | null>>();

function fetchLmsPromo(code: string): Promise<LmsPromo | null> {
  const key = code.toUpperCase();
  let req = promoRequests.get(key);
  if (!req) {
    req = (async () => {
      try {
        const res = await fetch(`/api/promo?code=${encodeURIComponent(code)}`, { cache: "no-store" });
        if (!res.ok) return null;
        const data = (await res.json()) as {
          promo: { code: string; description: string; discountType: "percentage" | "fixed"; discount: number } | null;
        };
        if (!data.promo || !(Number(data.promo.discount) > 0)) return null;
        const p = data.promo;
        const offer = p.discountType === "fixed" ? `$${p.discount} off` : `${p.discount}% off`;
        const desc = (p.description || "").trim();
        const rest = desc && desc.toLowerCase().startsWith(offer.toLowerCase()) ? desc.slice(offer.length) : " every course";
        return { code: p.code, offer, rest };
      } catch {
        return null; // network error → show no offer
      }
    })();
    promoRequests.set(key, req);
  }
  return req;
}

export function useLmsPromo(code: string): LmsPromo | null | undefined {
  const [promo, setPromo] = useState<LmsPromo | null | undefined>(code ? undefined : null);
  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    fetchLmsPromo(code).then((p) => {
      if (!cancelled) setPromo(p);
    });
    return () => {
      cancelled = true;
    };
  }, [code]);
  return promo;
}

/* ── Icons ──────────────────────────────────────────────────────────────── */

export function Snowflake({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
      <path d="M9.5 3.8L12 6.2l2.5-2.4M9.5 20.2L12 17.8l2.5 2.4M4 10.3l3.3.9-.9 3.3M20 13.7l-3.3-.9.9-3.3M4 13.7l3.3-.9-.9-3.3M20 10.3l-3.3.9.9 3.3" />
    </svg>
  );
}

export function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 1.5c.5 4.9 2.6 7.9 9 10.5-6.4 2.6-8.5 5.6-9 10.5-.5-4.9-2.6-7.9-9-10.5 6.4-2.6 8.5-5.6 9-10.5z" />
    </svg>
  );
}

/* ── Bar ────────────────────────────────────────────────────────────────── */

export function HolidayBar({
  kind,
  year,
  message,
  offer,
  applied = false,
  onApply,
  ctaLabel,
  onCta,
  dismissKey,
  title: titleOverride,
  icon,
  className = ""
}: {
  kind: RbsHoliday;
  year: number;
  /** Shown when there's no live offer. */
  message: string;
  /** The live promo (only once the LMS confirmed it). */
  offer?: { code: string; offer: string; rest: string } | null;
  applied?: boolean;
  onApply?: () => void;
  ctaLabel: string;
  onCta: () => void;
  /** sessionStorage key: × hides the bar for the rest of the visit. */
  dismissKey: string;
  /** Replaces the greeting ("Merry Christmas" / "Happy New Year 20XX"). */
  title?: string;
  /** Replaces the greeting icon (snowflake / sparkle). */
  icon?: ReactNode;
  /** Extra class for a page's own look (e.g. the homepage's). */
  className?: string;
}) {
  const [now, setNow] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(dismissKey)) setDismissed(true);
    } catch {
      /* storage unavailable — show the bar */
    }
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [dismissKey]);

  if (dismissed) return null;

  const title = titleOverride || (kind === "newyear" ? `Happy New Year ${year}` : "Merry Christmas");
  const target = now === null ? 0 : holidayTarget(kind, new Date(now));
  const left = now === null ? 0 : Math.max(0, Math.floor((target - now) / 1000));
  const showClock = now !== null && left > 0;
  const units: Array<[number, string]> = [
    [Math.floor(left / 86400), "days"],
    [Math.floor((left % 86400) / 3600), "hrs"],
    [Math.floor((left % 3600) / 60), "min"],
    [left % 60, "sec"]
  ];
  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(dismissKey, "1");
    } catch {
      /* ignore */
    }
  };

  return (
    <div className={`t321-hol t321-hol-bar t321-hol-bar--${kind}${offer ? " has-offer" : ""}${className ? ` ${className}` : ""}`} role="region" aria-label={title}>
      <span className="t321-hol-bar__shine" aria-hidden="true" />
      <div className="t321-hol-bar__inner">
        <p className="t321-hol-bar__greet">
          <span className="t321-hol-bar__icon" aria-hidden="true">
            {icon ?? (kind === "newyear" ? <Sparkle /> : <Snowflake />)}
          </span>
          <span className="t321-hol-bar__title">{title}</span>
          {offer ? (
            <span className="t321-hol-bar__deal">
              <strong>{offer.offer}</strong>
              <span className="t321-hol-bar__deal-rest">{offer.rest}</span>
            </span>
          ) : (
            <span className="t321-hol-bar__msg">{message}</span>
          )}
        </p>
        {showClock && (
          <p className="t321-hol-bar__clock" aria-label={`${kind === "newyear" ? `${year}` : "Christmas"} in ${units[0][0]} days ${units[1][0]} hours`}>
            <span className="t321-hol-bar__until" aria-hidden="true">
              {kind === "newyear" ? `${year} in` : "Christmas in"}
            </span>
            <span className="t321-hol-bar__tiles" aria-hidden="true">
              {units.map(([n, label]) => (
                <span key={label} className="t321-hol-bar__tile">
                  <b>{pad(n)}</b>
                  <small>{label}</small>
                </span>
              ))}
            </span>
          </p>
        )}
        {offer ? (
          <div className={`t321-hol-ticket${applied ? " is-applied" : ""}`}>
            <span className="t321-hol-ticket__code">{offer.code}</span>
            {applied ? (
              <span className="t321-hol-ticket__action t321-hol-ticket__action--done" role="status">
                <i className="fas fa-check" aria-hidden="true" /> Applied
              </span>
            ) : (
              <button type="button" className="t321-hol-ticket__action" onClick={onApply} aria-label={`Apply code ${offer.code}`}>
                Apply<span className="t321-hol-ticket__long"> code</span>
              </button>
            )}
          </div>
        ) : (
          <button type="button" className="t321-hol-bar__cta" onClick={onCta}>
            {ctaLabel} <i className="fas fa-arrow-right" aria-hidden="true" />
          </button>
        )}
      </div>
      <button type="button" className="t321-hol-bar__close" aria-label="Dismiss holiday message" onClick={dismiss}>
        <i className="fas fa-times" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Smooth scroll to an element id (instant under reduced motion). */
export function scrollToId(id: string) {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/* ── Hero ───────────────────────────────────────────────────────────────── */

// String lights: 8 swags across the hero's top (viewBox 1000×60, stretched to
// the full width), 3 bulbs on each swag, placed on the same curve.
const SWAGS = 8;
const SWAG_W = 1000 / SWAGS;
const swagY = (t: number) => (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 40 + t * t * 6;
const BULBS = Array.from({ length: SWAGS * 3 }, (_, i) => {
  const s = Math.floor(i / 3);
  const t = [0.25, 0.5, 0.75][i % 3];
  return { x: (s * SWAG_W + SWAG_W * t) / 10, y: swagY(t), i };
});
const WIRE = `M0,6 ${Array.from({ length: SWAGS }, (_, s) => `Q${s * SWAG_W + SWAG_W / 2},40 ${(s + 1) * SWAG_W},6`).join(" ")}`;
const BULB_COLORS: Record<RbsHoliday, string[]> = {
  christmas: ["#e0444b", "#f0b429", "#2fa86a", "#6cb8ff"],
  newyear: ["#f3c74f", "#f7e6b0", "#dfe7f1", "#e9ae8f"]
};

// Falling pieces (fixed values, so server and browser agree).
const FALL = Array.from({ length: 18 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  size: 7 + ((i * 5) % 9),
  dur: 11 + ((i * 7) % 9),
  delay: -((i * 13) % 17),
  drift: (i % 2 ? 1 : -1) * (14 + ((i * 3) % 20)),
  extra: i % 3 === 2
}));
export const CONFETTI = ["#f3c74f", "#0b2340", "#e9ae8f", "#c4922b", "#7c95b8"];
const SPARKS = [
  { x: 8, y: 30, s: 14, d: 0 },
  { x: 47, y: 14, s: 10, d: 1.2 },
  { x: 62, y: 70, s: 12, d: 2.1 },
  { x: 90, y: 22, s: 16, d: 0.6 },
  { x: 96, y: 62, s: 10, d: 1.7 },
  { x: 30, y: 84, s: 9, d: 2.6 }
];

export function HolidayHeroDecor({ kind }: { kind: RbsHoliday }) {
  const colors = BULB_COLORS[kind];
  return (
    <div className={`t321-hol t321-hol-hero t321-hol-hero--${kind}`} aria-hidden="true">
      <div className="t321-hol-lights">
        <svg className="t321-hol-lights__wire" viewBox="0 0 1000 60" preserveAspectRatio="none">
          <path d={WIRE} />
        </svg>
        {BULBS.map((b) => (
          <span
            key={b.i}
            className={`t321-hol-bulb${b.i % 2 ? " t321-hol-bulb--extra" : ""}`}
            style={holCss({ left: `${b.x}%`, top: `${b.y}px`, "--hol-c": colors[b.i % colors.length], "--hol-d": `${(b.i % 5) * 0.45}s` })}
          />
        ))}
      </div>
      {FALL.map((f, i) => (
        <span
          key={i}
          className={`t321-hol-fall${f.extra ? " t321-hol-fall--extra" : ""}${kind === "newyear" ? " t321-hol-fall--confetti" : ""}`}
          style={holCss({
            left: `${f.x}%`,
            "--hol-size": `${kind === "newyear" ? Math.round(f.size * 0.8) : f.size}px`,
            "--hol-dur": `${f.dur}s`,
            "--hol-delay": `${f.delay}s`,
            "--hol-drift": `${f.drift}px`,
            ...(kind === "newyear" ? { "--hol-c": CONFETTI[i % CONFETTI.length] } : {})
          })}
        >
          {kind === "christmas" && i % 3 === 0 ? <Snowflake /> : null}
        </span>
      ))}
      {kind === "newyear" &&
        SPARKS.map((s, i) => (
          <span
            key={`s${i}`}
            className="t321-hol-spark"
            style={holCss({ left: `${s.x}%`, top: `${s.y}%`, "--hol-size": `${s.s}px`, "--hol-d": `${s.d}s` })}
          >
            <Sparkle />
          </span>
        ))}
    </div>
  );
}

/* ── Lower sections ─────────────────────────────────────────────────────── */

const PAGE = [
  { x: "6%", s: 12, dur: "19s", delay: "-3s" },
  { x: "19%", s: 9, dur: "23s", delay: "-12s" },
  { x: "38%", s: 11, dur: "21s", delay: "-7s" },
  { x: "57%", s: 8, dur: "25s", delay: "-17s" },
  { x: "74%", s: 12, dur: "20s", delay: "-1s" },
  { x: "91%", s: 10, dur: "24s", delay: "-10s" }
];

/** `watch`: CSS selector of areas that switch the flakes off while on screen. */
export function HolidayPageFlakes({ kind, watch }: { kind: RbsHoliday; watch: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = Array.from(document.querySelectorAll(watch));
    if (!els.length) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setOn(visible.size === 0);
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [watch]);

  return (
    <div className={`t321-hol t321-hol-page${on ? " is-on" : ""}`} aria-hidden="true">
      {PAGE.map((p, i) => (
        <span
          key={i}
          className={`t321-hol-fall${i % 2 ? " t321-hol-fall--extra" : ""}${kind === "newyear" ? " t321-hol-fall--confetti" : ""}`}
          style={holCss({
            left: p.x,
            "--hol-size": `${p.s}px`,
            "--hol-dur": p.dur,
            "--hol-delay": p.delay,
            "--hol-drift": `${i % 2 ? 18 : -18}px`,
            ...(kind === "newyear" ? { "--hol-c": CONFETTI[i % CONFETTI.length] } : {})
          })}
        >
          {kind === "christmas" ? <Snowflake /> : null}
        </span>
      ))}
    </div>
  );
}
