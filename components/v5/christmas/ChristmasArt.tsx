"use client";

// Modern Christmas artwork for the homepage's ?event=christmas look: soft
// "3D icon" style — gradients, highlights and soft shadows instead of flat
// clip-art. Pure SVG (no images), each gradient id unique per instance.

import { useId } from "react";
import type { CSSProperties } from "react";

const useSvgId = () => useId().replace(/[^a-zA-Z0-9_-]/g, "");

/* ── Gift box ───────────────────────────────────────────────────────────── */

export type GiftTone = "red" | "green" | "navy" | "ice" | "gold" | "holly";
const GIFT: Record<GiftTone, { a: string; b: string; lid: string; ribbon: [string, string] }> = {
  red: { a: "#ff6b74", b: "#c4142a", lid: "#ff8a91", ribbon: ["#fff1c1", "#d9a441"] },
  green: { a: "#3fd39a", b: "#0c7a50", lid: "#62e2b0", ribbon: ["#fff1c1", "#d9a441"] },
  navy: { a: "#3d6fc0", b: "#0e2a5c", lid: "#5a88d4", ribbon: ["#ffd0d4", "#e0283f"] },
  ice: { a: "#ffffff", b: "#d4e2f1", lid: "#ffffff", ribbon: ["#ff9aa3", "#c8102e"] },
  gold: { a: "#ffe28f", b: "#c48d26", lid: "#fff0bd", ribbon: ["#ff8f99", "#c8102e"] },
  holly: { a: "#45c787", b: "#0d6b45", lid: "#68dba0", ribbon: ["#ff8f99", "#c8102e"] }
};

export function Gift({ tone = "red", className }: { tone?: GiftTone; className?: string }) {
  const id = useSvgId();
  const c = GIFT[tone];
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.a} />
          <stop offset="1" stopColor={c.b} />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.lid} />
          <stop offset="1" stopColor={c.a} />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={c.ribbon[1]} />
          <stop offset="0.45" stopColor={c.ribbon[0]} />
          <stop offset="1" stopColor={c.ribbon[1]} />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="94" rx="38" ry="4.5" fill="#0b1f33" opacity="0.14" />
      <rect x="15" y="46" width="70" height="46" rx="7" fill={`url(#${id}b)`} />
      <rect x="15" y="50" width="70" height="5" fill="#000" opacity="0.1" />
      <path d="M22 58V84" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.2" />
      <rect x="10" y="34" width="80" height="17" rx="6" fill={`url(#${id}l)`} />
      <rect x="14" y="36.5" width="72" height="3" rx="1.5" fill="#fff" opacity="0.4" />
      <rect x="44" y="34" width="12" height="58" fill={`url(#${id}r)`} />
      <path d="M50 33C40 14 22 16 26 28C29 36 42 35 50 33Z" fill={`url(#${id}r)`} />
      <path d="M50 33C60 14 78 16 74 28C71 36 58 35 50 33Z" fill={`url(#${id}r)`} />
      <path d="M50 33C43 22 33 21 33 27M50 33C57 22 67 21 67 27" stroke={c.ribbon[1]} strokeWidth="1.5" fill="none" opacity="0.55" />
      <circle cx="50" cy="33" r="5.5" fill={c.ribbon[1]} />
      <circle cx="48.4" cy="31.4" r="1.8" fill="#fff" opacity="0.6" />
    </svg>
  );
}

/* ── Golden bells with a satin bow ──────────────────────────────────────── */

export function Bells({ className }: { className?: string }) {
  const id = useSvgId();
  const bell = (
    <>
      <path d="M50 16C33 16 25 31 25 49C25 64 21 72 13 78H87C79 72 75 64 75 49C75 31 67 16 50 16Z" fill={`url(#${id}g)`} />
      <path d="M37 29C32 37 31 50 32 62" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity="0.55" fill="none" />
      <rect x="10" y="75" width="80" height="9" rx="4.5" fill={`url(#${id}d)`} />
      <circle cx="50" cy="90" r="7" fill={`url(#${id}d)`} />
      <circle cx="47.6" cy="87.6" r="2" fill="#fff" opacity="0.55" />
    </>
  );
  return (
    <svg className={className} viewBox="0 0 160 132" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset="0.45" stopColor="#f0c75e" />
          <stop offset="1" stopColor="#b98322" />
        </linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6b955" />
          <stop offset="1" stopColor="#8f6116" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5a68" />
          <stop offset="1" stopColor="#a50f22" />
        </linearGradient>
      </defs>
      <path d="M80 32L59 44M80 32L101 44" stroke="#c8102e" strokeWidth="3" strokeLinecap="round" />
      <g className="hh-bell hh-bell--l">
        <g transform="translate(0 26) rotate(16 50 50)">{bell}</g>
      </g>
      <g className="hh-bell hh-bell--r">
        <g transform="translate(60 26) rotate(-16 50 50)">{bell}</g>
      </g>
      {/* Holly and a satin bow on top. */}
      <path d="M80 30C70 15 52 14 49 24C60 22 66 29 80 30Z" fill="#169c63" />
      <path d="M80 30C90 15 108 14 111 24C100 22 94 29 80 30Z" fill="#0f8152" />
      <path d="M78 33L68 56L75 53L79 60Z" fill={`url(#${id}s)`} />
      <path d="M82 33L92 56L85 53L81 60Z" fill={`url(#${id}s)`} />
      <ellipse cx="67" cy="26" rx="14" ry="8.5" transform="rotate(-18 67 26)" fill={`url(#${id}s)`} />
      <ellipse cx="93" cy="26" rx="14" ry="8.5" transform="rotate(18 93 26)" fill={`url(#${id}s)`} />
      <ellipse cx="64" cy="23" rx="6" ry="2.4" transform="rotate(-18 64 23)" fill="#fff" opacity="0.35" />
      <circle cx="80" cy="30" r="6.5" fill="#b3122a" />
      <circle cx="78" cy="28" r="2" fill="#fff" opacity="0.45" />
    </svg>
  );
}

/* ── Modern tree: faceted tiers, gold garland, glowing star ─────────────── */

export function Tree({ className }: { className?: string }) {
  const id = useSvgId();
  const balls: Array<[number, number, number, string]> = [
    [44, 106, 5, "#e0283f"],
    [80, 100, 4.5, "#f0c75e"],
    [61, 74, 4, "#ffffff"],
    [41, 82, 3.6, "#f0c75e"],
    [86, 120, 4.6, "#e0283f"],
    [53, 44, 3.4, "#e0283f"],
    [70, 52, 3, "#ffffff"]
  ];
  return (
    <svg className={className} viewBox="0 0 120 160" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}1`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fcf95" />
          <stop offset="1" stopColor="#0b6643" />
        </linearGradient>
        <linearGradient id={`${id}2`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fdaa1" />
          <stop offset="1" stopColor="#0f7a4f" />
        </linearGradient>
        <linearGradient id={`${id}3`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6ae6b4" />
          <stop offset="1" stopColor="#139060" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset="1" stopColor="#d9a441" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="152" rx="40" ry="5" fill="#0b1f33" opacity="0.14" />
      <rect x="53" y="124" width="14" height="22" rx="3" fill="#8a5a3c" />
      <path d="M60 50L103 120Q106 127 98 127H22Q14 127 17 120Z" fill={`url(#${id}1)`} />
      <path d="M60 50L103 120Q106 127 98 127H60Z" fill="#000" opacity="0.12" />
      <path d="M60 30L92 88Q95 94 88 94H32Q25 94 28 88Z" fill={`url(#${id}2)`} />
      <path d="M60 30L92 88Q95 94 88 94H60Z" fill="#000" opacity="0.12" />
      <path d="M60 12L80 54Q82 60 76 60H44Q38 60 40 54Z" fill={`url(#${id}3)`} />
      <path d="M60 12L80 54Q82 60 76 60H60Z" fill="#000" opacity="0.12" />
      <g fill="none" stroke="#f3d27a" strokeWidth="2.4" strokeDasharray="0.1 6" strokeLinecap="round">
        <path d="M43 50Q60 61 77 46" />
        <path d="M31 84Q60 98 88 78" />
        <path d="M24 116Q60 132 98 110" />
      </g>
      {balls.map(([cx, cy, r, fill], k) => (
        <g key={k} className="hh-tree-ball" style={{ animationDelay: `${(k % 4) * 0.5}s` }}>
          <circle cx={cx} cy={cy} r={r} fill={fill} stroke={fill === "#ffffff" ? "#cfe0f2" : "none"} strokeWidth="0.8" />
          <circle cx={cx - r * 0.35} cy={cy - r * 0.35} r={r * 0.32} fill="#fff" opacity="0.6" />
        </g>
      ))}
      <path
        className="hh-tree-star"
        d="M60 1L63.2 8.6L71.4 9.2L65.1 14.5L67.1 22.5L60 18.2L52.9 22.5L54.9 14.5L48.6 9.2L56.8 8.6Z"
        fill={`url(#${id}s)`}
      />
    </svg>
  );
}

/* ── Santa hat (for a card corner) ──────────────────────────────────────── */

export function SantaHat({ className }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} viewBox="0 0 80 62" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5a68" />
          <stop offset="1" stopColor="#b3122a" />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe8f2" />
        </linearGradient>
      </defs>
      <path d="M12 44C13 25 26 9 44 7C57 6 67 14 70 27C64 23 57 23 53 27C55 33 57 39 59 44Z" fill={`url(#${id}h)`} />
      <path d="M44 7C57 6 67 14 70 27C66 25 62 24 58 25C56 17 51 10 44 7Z" fill="#000" opacity="0.12" />
      <rect x="7" y="41" width="57" height="14" rx="7" fill={`url(#${id}w)`} />
      <rect x="12" y="43.5" width="38" height="2.5" rx="1.25" fill="#fff" />
      <circle cx="70" cy="29" r="7" fill={`url(#${id}w)`} />
    </svg>
  );
}

/* ── Small bell icon (for the top bar) ──────────────────────────────────── */

export function BellIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5a1.1 1.1 0 0 1 1.1 1.1v.7a6.2 6.2 0 0 1 5 6.1v3.3l1.7 2.5a.7.7 0 0 1-.6 1.1H4.8a.7.7 0 0 1-.6-1.1L5.9 13.7v-3.3a6.2 6.2 0 0 1 5-6.1v-.7A1.1 1.1 0 0 1 12 2.5zm-2.3 16.3h4.6a2.3 2.3 0 0 1-4.6 0z" />
    </svg>
  );
}

/* ── The crew: four round little characters in one style ────────────────── */
// Same viewBox (100×120, feet on y≈114) so they line up side by side.

const INK = "#1d2b3a";

function Eyes({ y, x1, x2, r = 2.7 }: { y: number; x1: number; x2: number; r?: number }) {
  return (
    <g className="hh-blink">
      <circle cx={x1} cy={y} r={r} fill={INK} />
      <circle cx={x2} cy={y} r={r} fill={INK} />
      <circle cx={x1 + 0.9} cy={y - 0.9} r={r * 0.34} fill="#fff" />
      <circle cx={x2 + 0.9} cy={y - 0.9} r={r * 0.34} fill="#fff" />
    </g>
  );
}

const Cheeks = ({ y, x1, x2, r = 4 }: { y: number; x1: number; x2: number; r?: number }) => (
  <>
    <circle cx={x1} cy={y} r={r} fill="#ff8f9a" opacity="0.5" />
    <circle cx={x2} cy={y} r={r} fill="#ff8f9a" opacity="0.5" />
  </>
);

const Shadow = () => <ellipse cx="50" cy="115" rx="25" ry="3.5" fill="#0b1f33" opacity="0.12" />;

export function Reindeer({ className }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} viewBox="0 0 100 120" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9a06c" />
          <stop offset="1" stopColor="#96603a" />
        </linearGradient>
        <radialGradient id={`${id}n`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ff8a91" />
          <stop offset="1" stopColor="#c8102e" />
        </radialGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3fd39a" />
          <stop offset="1" stopColor="#0c7a50" />
        </linearGradient>
      </defs>
      <Shadow />
      <g fill="none" stroke="#7a4a2a" strokeWidth="4" strokeLinecap="round">
        <path d="M38 32Q34 19 26 11M33 21L23 22M36 26L42 16" />
        <path d="M62 32Q66 19 74 11M67 21L77 22M64 26L58 16" />
      </g>
      <rect x="37" y="103" width="9" height="12" rx="3.5" fill="#5f3a22" />
      <rect x="54" y="103" width="9" height="12" rx="3.5" fill="#5f3a22" />
      <ellipse cx="50" cy="92" rx="19" ry="20" fill={`url(#${id}b)`} />
      <ellipse cx="50" cy="97" rx="10.5" ry="13" fill="#f4dcc0" />
      <ellipse cx="23" cy="43" rx="9" ry="5.5" transform="rotate(-24 23 43)" fill={`url(#${id}b)`} />
      <ellipse cx="77" cy="43" rx="9" ry="5.5" transform="rotate(24 77 43)" fill={`url(#${id}b)`} />
      <ellipse cx="23" cy="43.5" rx="5" ry="2.6" transform="rotate(-24 23 43.5)" fill="#f7b9b0" />
      <ellipse cx="77" cy="43.5" rx="5" ry="2.6" transform="rotate(24 77 43.5)" fill="#f7b9b0" />
      <ellipse cx="50" cy="51" rx="25" ry="22" fill={`url(#${id}b)`} />
      <ellipse cx="41" cy="37" rx="9" ry="3.6" transform="rotate(-20 41 37)" fill="#fff" opacity="0.2" />
      <ellipse cx="50" cy="60" rx="14" ry="10" fill="#f4dcc0" />
      <Cheeks y={55} x1={32} x2={68} />
      <Eyes y={46} x1={39.5} x2={60.5} />
      <path d="M45 64Q50 68 55 64" stroke={INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <circle className="hh-nose" cx="50" cy="55.5" r="6" fill={`url(#${id}n)`} />
      <circle cx="48" cy="53.4" r="1.8" fill="#fff" opacity="0.7" />
      <rect x="31" y="70" width="38" height="9" rx="4.5" fill={`url(#${id}s)`} />
      <path d="M57 76h9v14a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3Z" fill={`url(#${id}s)`} />
      <path d="M57 88h9" stroke="#fff" strokeWidth="1.4" opacity="0.5" />
    </svg>
  );
}

/** A modern Santa: clean geometric shapes, a flowing beard, happy closed
 *  eyes, a sleek hat — one mitten waving, the other reaching for his bag. */
export function Santa({ className }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} viewBox="0 0 100 120" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2404f" />
          <stop offset="1" stopColor="#a50f22" />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe1cf" />
          <stop offset="1" stopColor="#f5b99b" />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e3ebf5" />
        </linearGradient>
        <linearGradient id={`${id}gd`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe3a0" />
          <stop offset="1" stopColor="#c9962f" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="116" rx="26" ry="3.5" fill="#0b1f33" opacity="0.12" />
      {/* Boots. */}
      <rect x="31" y="106" width="17" height="9" rx="4.5" fill="#1d2b3a" />
      <rect x="52" y="106" width="17" height="9" rx="4.5" fill="#1d2b3a" />
      {/* Left arm reaching down (towards the bag), right arm waving. */}
      <path d="M30 72C22 78 18 88 19 96" stroke={`url(#${id}r)`} strokeWidth="10" strokeLinecap="round" fill="none" />
      <circle cx="19" cy="98" r="6" fill="#1d2b3a" />
      <g className="hh-wave">
        <path d="M70 72C79 68 84 60 85 51" stroke={`url(#${id}r)`} strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="85" cy="48" r="6" fill="#1d2b3a" />
      </g>
      {/* Coat: one clean capsule, a fur hem and centre line, belt with a gold buckle. */}
      <path d="M26 108V84C26 70 36 62 50 62C64 62 74 70 74 84V108Z" fill={`url(#${id}r)`} />
      <path d="M50 62C64 62 74 70 74 84V108H62V84C62 72 58 64 50 62Z" fill="#000" opacity="0.1" />
      <rect x="46.5" y="66" width="7" height="40" rx="3.5" fill={`url(#${id}w)`} />
      <rect x="24" y="102" width="52" height="8" rx="4" fill={`url(#${id}w)`} />
      <rect x="26" y="86" width="48" height="6" fill="#1d2b3a" />
      <rect x="44" y="84" width="12" height="10" rx="2.5" fill="none" stroke={`url(#${id}gd)`} strokeWidth="2.6" />
      {/* Face and a flowing beard. */}
      <circle cx="50" cy="42" r="15" fill={`url(#${id}f)`} />
      <path d="M33 44C33 64 42 76 50 78C58 76 67 64 67 44C62 51 56 54 50 54C44 54 38 51 33 44Z" fill={`url(#${id}w)`} />
      <path d="M50 54C56 54 62 51 67 44C67 58 62 70 56 75C59 66 58 58 50 54Z" fill="#d7e2ef" opacity="0.6" />
      <circle cx="40" cy="47" r="3.2" fill="#ff8f9a" opacity="0.5" />
      <circle cx="60" cy="47" r="3.2" fill="#ff8f9a" opacity="0.5" />
      <g className="hh-blink" fill="none" stroke="#1d2b3a" strokeWidth="2" strokeLinecap="round">
        <path d="M41 41.5Q44 38.5 47 41.5" />
        <path d="M53 41.5Q56 38.5 59 41.5" />
      </g>
      <path d="M50 50C46 47 40 48 38 52C42 54 47 53 50 51C53 53 58 54 62 52C60 48 54 47 50 50Z" fill="#fff" />
      <circle cx="50" cy="47.5" r="3" fill="#f29a8a" />
      {/* Sleek hat flopping to the side. */}
      <path d="M34 34C35 18 46 10 58 12C70 14 78 22 80 34C76 31 71 31 68 34L66 33Z" fill={`url(#${id}r)`} />
      <path d="M58 12C70 14 78 22 80 34C77 32 74 31 71 32C69 24 65 17 58 12Z" fill="#000" opacity="0.12" />
      <rect x="32" y="29" width="36" height="9" rx="4.5" fill={`url(#${id}w)`} />
      <circle cx="80" cy="36" r="5.5" fill={`url(#${id}w)`} />
    </svg>
  );
}

export function Snowman({ className }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} viewBox="0 0 100 120" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}w`} cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d6e3f1" />
        </radialGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a7fd0" />
          <stop offset="1" stopColor="#12306a" />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5a68" />
          <stop offset="1" stopColor="#b3122a" />
        </linearGradient>
      </defs>
      <Shadow />
      <g fill="none" stroke="#8a5a3c" strokeWidth="3" strokeLinecap="round">
        <path d="M26 82L11 71M15 74L10 78" />
        <path className="hh-wave" d="M74 82L89 69M85 72.5L91 74" />
      </g>
      <circle cx="50" cy="87" r="27" fill={`url(#${id}w)`} stroke="#c7d7ea" strokeWidth="1" />
      <circle cx="50" cy="45" r="20" fill={`url(#${id}w)`} stroke="#c7d7ea" strokeWidth="1" />
      <circle cx="50" cy="84" r="2.6" fill={INK} />
      <circle cx="50" cy="96" r="2.6" fill={INK} />
      <Cheeks y={54} x1={36} x2={63} r={3.6} />
      <Eyes y={47.5} x1={42} x2={58} />
      <path d="M42 59Q48 64 54 60" stroke={INK} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M50 50.5L66 54L50 57.5Z" fill="#ff8a3d" stroke="#ff8a3d" strokeWidth="2" strokeLinejoin="round" />
      <rect x="29" y="62" width="42" height="9" rx="4.5" fill={`url(#${id}s)`} />
      <path d="M58 68h9v15a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3Z" fill={`url(#${id}s)`} />
      <path d="M58 81h9" stroke="#fff" strokeWidth="1.4" opacity="0.5" />
      <path d="M31 38C31 14 69 14 69 38Z" fill={`url(#${id}g)`} />
      <rect x="28" y="33" width="44" height="10" rx="5" fill="#6f9be0" />
      <rect x="33" y="35" width="30" height="2.2" rx="1.1" fill="#fff" opacity="0.45" />
      <circle cx="50" cy="17" r="6" fill="#fff" stroke="#c7d7ea" strokeWidth="1" />
    </svg>
  );
}

export function Penguin({ className }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} viewBox="0 0 100 120" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a5f99" />
          <stop offset="1" stopColor="#0e2242" />
        </linearGradient>
        <radialGradient id={`${id}w`} cx="0.4" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dbe6f2" />
        </radialGradient>
        <radialGradient id={`${id}m`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ff7a85" />
          <stop offset="1" stopColor="#b3122a" />
        </radialGradient>
      </defs>
      <Shadow />
      <ellipse cx="40" cy="113" rx="9" ry="4" fill="#ff9a3d" />
      <ellipse cx="60" cy="113" rx="9" ry="4" fill="#ff9a3d" />
      <g className="hh-flap hh-flap--l">
        <ellipse cx="21" cy="80" rx="6" ry="16" transform="rotate(16 21 80)" fill={`url(#${id}b)`} />
      </g>
      <g className="hh-flap hh-flap--r">
        <ellipse cx="79" cy="80" rx="6" ry="16" transform="rotate(-16 79 80)" fill={`url(#${id}b)`} />
      </g>
      <ellipse cx="50" cy="74" rx="30" ry="39" fill={`url(#${id}b)`} />
      <ellipse cx="38" cy="46" rx="9" ry="4" transform="rotate(-28 38 46)" fill="#fff" opacity="0.16" />
      <ellipse cx="50" cy="83" rx="20" ry="28" fill={`url(#${id}w)`} />
      <circle cx="41" cy="58" r="12" fill="#fff" />
      <circle cx="59" cy="58" r="12" fill="#fff" />
      <Cheeks y={65} x1={35} x2={65} r={3.6} />
      <Eyes y={57} x1={41.5} x2={58.5} />
      <path d="M44.5 63Q50 60 55.5 63Q50 70.5 44.5 63Z" fill="#ff9a3d" />
      <path d="M22 54C22 26 78 26 78 54" fill="none" stroke="#c8102e" strokeWidth="4" strokeLinecap="round" />
      <circle cx="21" cy="57" r="8.5" fill={`url(#${id}m)`} />
      <circle cx="79" cy="57" r="8.5" fill={`url(#${id}m)`} />
      <circle cx="18.5" cy="54" r="2.4" fill="#fff" opacity="0.4" />
      <circle cx="76.5" cy="54" r="2.4" fill="#fff" opacity="0.4" />
    </svg>
  );
}

/* ── One small gold bell, and a gold sparkle ────────────────────────────── */

export function GoldBell({ className, style }: { className?: string; style?: CSSProperties }) {
  const id = useSvgId();
  return (
    <svg className={className} style={style} viewBox="0 0 100 104" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset="0.45" stopColor="#f0c75e" />
          <stop offset="1" stopColor="#b98322" />
        </linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6b955" />
          <stop offset="1" stopColor="#8f6116" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="9" r="6" fill="none" stroke={`url(#${id}d)`} strokeWidth="4" />
      <path d="M50 16C33 16 25 31 25 49C25 64 21 72 13 78H87C79 72 75 64 75 49C75 31 67 16 50 16Z" fill={`url(#${id}g)`} />
      <path d="M37 29C32 37 31 50 32 62" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity="0.6" fill="none" />
      <rect x="10" y="75" width="80" height="9" rx="4.5" fill={`url(#${id}d)`} />
      <circle cx="50" cy="91" r="7" fill={`url(#${id}d)`} />
      <circle cx="47.6" cy="88.6" r="2" fill="#fff" opacity="0.55" />
    </svg>
  );
}

export function Glint({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0C12.8 7.6 16.4 11.2 24 12C16.4 12.8 12.8 16.4 12 24C11.2 16.4 7.6 12.8 0 12C7.6 11.2 11.2 7.6 12 0Z" fill="#f6d77f" />
      <circle cx="12" cy="12" r="2.2" fill="#fffbe9" />
    </svg>
  );
}

/* ── Santa's bag of goodies (gifts and a candy cane peeking out) ────────── */

export function GoodiesSack({ className }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} viewBox="0 0 100 104" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9a86a" />
          <stop offset="1" stopColor="#8a5a2c" />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6b74" />
          <stop offset="1" stopColor="#b3122a" />
        </linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3fd39a" />
          <stop offset="1" stopColor="#0c7a50" />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="100" rx="38" ry="4" fill="#0b1f33" opacity="0.14" />
      {/* Goodies peeking out of the top. */}
      <path d="M58 30L62 6Q64 0 70 2Q76 5 72 11" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M58 30L62 6Q64 0 70 2Q76 5 72 11" fill="none" stroke="#e0283f" strokeWidth="5" strokeDasharray="3 4" strokeLinecap="butt" />
      <g transform="rotate(-12 34 22)">
        <rect x="22" y="12" width="24" height="20" rx="3" fill={`url(#${id}r)`} />
        <rect x="31" y="12" width="6" height="20" fill="#f3d27a" />
      </g>
      <g transform="rotate(10 52 20)">
        <rect x="42" y="14" width="18" height="16" rx="2.5" fill={`url(#${id}g)`} />
        <rect x="42" y="19" width="18" height="4" fill="#f3d27a" />
      </g>
      {/* The sack. */}
      <path d="M18 96C4 88 6 60 22 46L34 34H66L78 46C94 60 96 88 82 96Z" fill={`url(#${id}s)`} />
      <path d="M30 34Q50 26 70 34L66 40Q50 34 34 40Z" fill="#b98a52" />
      <path d="M33 41Q50 36 67 41" stroke="#c8102e" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M58 42Q66 50 62 56M58 42Q52 52 56 57" stroke="#c8102e" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M28 58C24 68 25 80 30 88" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.28" fill="none" />
      <path d="M50 66L52.6 71.6L58.8 72.2L54.1 76.3L55.5 82.3L50 79.1L44.5 82.3L45.9 76.3L41.2 72.2L47.4 71.6Z" fill="#f3d27a" opacity="0.9" />
    </svg>
  );
}

/* ── Candy cane ─────────────────────────────────────────────────────────── */

export function CandyCane({ className }: { className?: string }) {
  const d = "M10 46V14C10 7 14 4 19 4C24 4 28 7 28 13";
  return (
    <svg className={className} viewBox="0 0 36 50" aria-hidden="true">
      <path d={d} fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#e0283f" strokeWidth="7" strokeDasharray="4 5" />
      <path d="M8.2 42V15C8.2 10 10 7.5 13 6.2" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/* ── Christmas scene: a full tree with gifts at its base and a red sleigh
       piled with presents beside it (one compact group, no gaps) ─────────── */

const XT_TONES = ["#0c4129", "#16603c", "#23804f", "#4fa874"];
/** Needles for a cone-shaped tree: tiers of drooping branches either side. */
function treeNeedles(cx: number, top: number, base: number, maxW: number) {
  const groups: string[] = XT_TONES.map(() => "");
  const r1 = (n: number) => n.toFixed(1);
  let tier = 0;
  for (let y = top + 8; y <= base - 4; y += 7, tier++) {
    const w = 5 + ((y - top) / (base - top)) * maxW;
    for (const side of [-1, 1]) {
      const ex = cx + side * w, ey = y + 6 + w * 0.22;
      const len = Math.hypot(ex - cx, ey - y);
      const dx = (ex - cx) / len, dy = (ey - y) / len, nx = -dy, ny = dx;
      let i = 0;
      for (let s = 2; s < len; s += 2.4, i++) {
        const px = cx + dx * s, py = y + dy * s;
        const L = 6 + 3.5 * (1 - s / len) + ((i + tier) % 3) * 0.7;
        for (const sd of [1, -1]) {
          const ang = ((48 + ((i * 11 + tier * 5) % 14)) * Math.PI) / 180;
          const vx = dx * Math.cos(ang) + sd * nx * Math.sin(ang), vy = dy * Math.cos(ang) + sd * ny * Math.sin(ang);
          const g = s > len * 0.8 ? 3 : (i + tier + (sd > 0 ? 0 : 1)) % 3;
          groups[g] += "M" + r1(px) + " " + r1(py) + "l" + r1(vx * L) + " " + r1(vy * L);
        }
      }
    }
  }
  return groups;
}
// Tree: centre x 262, top 14, base 196, half-width up to 72.
const TREE = treeNeedles(262, 14, 196, 66);
const TREE_ORN: Array<[number, number, number, "gold" | "red"]> = [
  [256, 52, 4.2, "red"], [270, 74, 4.6, "gold"], [248, 92, 4.8, "gold"], [280, 104, 5, "red"], [236, 122, 5.2, "red"],
  [262, 128, 5.4, "gold"], [294, 136, 5.2, "gold"], [222, 154, 5.6, "gold"], [252, 160, 5.8, "red"], [286, 166, 5.6, "red"],
  [312, 170, 5.4, "gold"], [212, 182, 5.6, "red"], [240, 188, 6, "gold"], [304, 190, 5.8, "gold"]
];
const TREE_LIGHTS: Array<[number, number]> = [
  [264, 38], [252, 68], [276, 90], [242, 110], [266, 112], [288, 120], [230, 140], [272, 146], [300, 152],
  [218, 170], [266, 176], [322, 182], [228, 196], [282, 196]
];
const sparkD = (x: number, y: number, r: number) =>
  "M" + x + " " + (y - r) + "Q" + x + " " + y + " " + (x + r) + " " + y + "Q" + x + " " + y + " " + x + " " + (y + r) + "Q" + x + " " + y + " " + (x - r) + " " + y + "Q" + x + " " + y + " " + x + " " + (y - r) + "Z";

type BoxSpec = { x: number; yb: number; w: number; h: number; d: number; front: string; side: string; top: string; rib: string; ribDark: string };
const RED = { front: "#c8102e", side: "#8a0b1d", top: "#e2445c", rib: "#f3cf6e", ribDark: "#c48d26" };
const GOLD = { front: "#e5bf62", side: "#b48526", top: "#f6e2a6", rib: "#d42a3f", ribDark: "#97101f" };
const GREEN = { front: "#13734b", side: "#0a4a2f", top: "#2c9a68", rib: "#f3cf6e", ribDark: "#c48d26" };
const IVORY = { front: "#f6efe2", side: "#d9ccb4", top: "#fffaf0", rib: "#d42a3f", ribDark: "#97101f" };

function GiftBox({ b, gid }: { b: BoxSpec; gid: string }) {
  const { x, yb, w, h, d, front, side, top, rib, ribDark } = b;
  const dy = d * 0.6, cx = x + w / 2, ty = yb - h;
  const bx = cx + d / 2, by = ty - dy / 2, s = Math.min(1, w / 44);
  return (
    <g>
      <rect x={x} y={ty} width={w} height={h} fill={front} />
      <rect x={x} y={ty} width={w} height={h} fill={"url(#" + gid + "shade)"} />
      <path d={"M" + (x + w) + " " + ty + "L" + (x + w + d) + " " + (ty - dy) + "V" + (yb - dy) + "L" + (x + w) + " " + yb + "Z"} fill={side} />
      <path d={"M" + x + " " + ty + "L" + (x + d) + " " + (ty - dy) + "H" + (x + w + d) + "L" + (x + w) + " " + ty + "Z"} fill={top} />
      <rect x={cx - 3 * s} y={ty} width={6 * s} height={h} fill={rib} />
      <rect x={x} y={ty + h / 2 - 3 * s} width={w} height={6 * s} fill={rib} />
      <path d={"M" + (x + w) + " " + (ty + h / 2 - 3 * s) + "L" + (x + w + d) + " " + (ty + h / 2 - 3 * s - dy) + "V" + (ty + h / 2 + 3 * s - dy) + "L" + (x + w) + " " + (ty + h / 2 + 3 * s) + "Z"} fill={ribDark} />
      <path d={"M" + (cx - 3 * s) + " " + ty + "L" + (cx - 3 * s + d) + " " + (ty - dy) + "H" + (cx + 3 * s + d) + "L" + (cx + 3 * s) + " " + ty + "Z"} fill={rib} />
      <path d={"M" + (x + 3) + " " + (ty + 4) + "V" + (yb - 4)} stroke="#fff" strokeWidth="1.2" opacity="0.22" />
      <g transform={"translate(" + bx + " " + by + ") scale(" + s + ")"}>
        <path d="M0 0C-6-13-19-11-15-3C-12 3-5 1 0 0Z" fill={rib} />
        <path d="M0 0C6-13 19-11 15-3C12 3 5 1 0 0Z" fill={ribDark} />
        <path d="M-1 0l-6 10M1 0l6 9" stroke={rib} strokeWidth="2.6" strokeLinecap="round" />
        <circle r="3" fill={ribDark} />
      </g>
    </g>
  );
}

// Presents at the tree's base, and the pile inside the sleigh.
const BASE_GIFTS: BoxSpec[] = [
  { x: 198, yb: 216, w: 42, h: 32, d: 12, ...RED },
  { x: 244, yb: 218, w: 34, h: 26, d: 10, ...GOLD },
  { x: 284, yb: 216, w: 40, h: 30, d: 12, ...GREEN }
];
// Little presents on the snow drift, in the scene's own coordinates.
const LITTLE_GIFTS: BoxSpec[] = [
  { x: -98, yb: 299, w: 15, h: 12, d: 5, ...RED },
  { x: -79, yb: 300, w: 11, h: 9, d: 4, ...GOLD },
  { x: -58, yb: 298, w: 14, h: 13, d: 5, ...GREEN },
  { x: -38, yb: 299, w: 10, h: 8, d: 4, ...IVORY },
  { x: -20, yb: 297, w: 13, h: 11, d: 5, ...RED }
];
// A string of warm lights draped along the front of the snow.
const LIGHT_SWAGS: Array<[number, number]> = [[-108, -78], [-78, -48], [-48, -18], [-18, 12], [12, 44], [44, 76], [76, 108], [108, 140], [140, 158]];
const STRING_LIGHTS = LIGHT_SWAGS.flatMap(([x0, x1], i) => {
  const m = (x0 + x1) / 2;
  return [
    { x: m, y: 303.2, tone: i % 3 === 1 ? "#fff6dc" : "#ffd36b" },
    { x: x1, y: 300.4, tone: i % 2 ? "#ffe7a1" : "#fff6dc" }
  ];
});
const SLEIGH_GIFTS: BoxSpec[] = [
  { x: 64, yb: 146, w: 28, h: 22, d: 8, ...IVORY },
  { x: 118, yb: 144, w: 30, h: 26, d: 8, ...GREEN },
  { x: 42, yb: 172, w: 40, h: 30, d: 10, ...GOLD },
  { x: 84, yb: 172, w: 46, h: 38, d: 12, ...RED },
  { x: 132, yb: 172, w: 26, h: 22, d: 8, ...GOLD }
];

/** The red sleigh with its pile of presents (uses the caller's gradients). */
function SleighBody({ id }: { id: string }) {
  const u = (n: string) => "url(#" + id + n + ")";
  return (
    <g>
        {SLEIGH_GIFTS.map((b, i) => <GiftBox key={i} b={b} gid={id} />)}
        <path d="M168 118C176 118 178 128 176 140L170 186C169 192 164 196 156 196H52C36 196 26 188 22 176C18 164 14 150 8 146C2 142 2 132 10 130C18 128 24 136 26 144C30 156 40 162 54 162H150C156 162 158 150 160 130C161 122 163 118 168 118Z" fill={u("sleigh")} />
        <path d="M10 130C18 128 24 136 26 144C30 156 40 162 54 162H150C156 162 158 150 160 130C161 122 163 118 168 118" fill="none" stroke={u("runner")} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M40 178C60 172 110 172 150 178" fill="none" stroke="#f3cf6e" strokeWidth="1.2" opacity="0.7" />
        <path d="M34 196V212M78 196V212M122 196V212M158 196V212" stroke={u("runner")} strokeWidth="3" strokeLinecap="round" />
        <path d="M2 212H164C174 212 180 206 182 198M2 212C-6 212-7 202 1 200" fill="none" stroke={u("runner")} strokeWidth="3.4" strokeLinecap="round" />
    </g>
  );
}

/** Gradients the sleigh and gift boxes need. */
function SleighDefs({ id }: { id: string }) {
  return (
    <>
      <linearGradient id={id + "sleigh"} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ef3b52" />
        <stop offset="0.55" stopColor="#c8102e" />
        <stop offset="1" stopColor="#7e0918" />
      </linearGradient>
      <linearGradient id={id + "runner"} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#c48d26" />
        <stop offset="0.5" stopColor="#fff0b8" />
        <stop offset="1" stopColor="#c48d26" />
      </linearGradient>
      <linearGradient id={id + "shade"} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
        <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.14" />
      </linearGradient>
    </>
  );
}

/** Just the sleigh full of presents, on a little snow drift, with gold sparkles. */
export function GiftSleigh({ className }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} viewBox="-12 88 204 134" aria-hidden="true">
      <defs>
        <SleighDefs id={id} />
      </defs>
      <path d="M-10 220C0 210 30 206 90 207C140 206 176 210 190 220Z" fill="#ffffff" />
      <path d="M-10 220C0 210 30 206 90 207C140 206 176 210 190 220" fill="none" stroke="#dbe6f3" strokeWidth="1.2" />
      <SleighBody id={id} />
      {[[-2, 108, 5.5], [176, 112, 5], [96, 94, 4.5], [186, 168, 4]].map(([x, y, r], i) => (
        <path key={i} className="hh-xspark" d={sparkD(x, y, r)} fill="#f0c75e" style={{ animationDelay: -i * 0.4 + "s" }} />
      ))}
    </svg>
  );
}

/** A small bunch of wrapped presents on a little snow drift, with gold sparkles. */
const BUNCH: BoxSpec[] = [
  { x: 36, yb: 62, w: 30, h: 24, d: 9, ...GOLD },
  { x: 6, yb: 96, w: 46, h: 36, d: 12, ...RED },
  { x: 56, yb: 98, w: 38, h: 50, d: 11, ...GREEN },
  { x: 100, yb: 96, w: 42, h: 30, d: 12, ...IVORY },
  { x: 124, yb: 99, w: 26, h: 20, d: 8, ...RED }
];
export function GiftBunch({ className }: { className?: string }) {
  const id = useSvgId();
  return (
    <svg className={className} viewBox="-6 22 172 86" aria-hidden="true">
      <defs>
        <SleighDefs id={id} />
      </defs>
      <path d="M-4 104C6 96 34 93 80 94C124 93 150 96 164 104Z" fill="#ffffff" />
      <path d="M-4 104C6 96 34 93 80 94C124 93 150 96 164 104" fill="none" stroke="#dbe6f3" strokeWidth="1.2" />
      {BUNCH.map((b, i) => <GiftBox key={i} b={b} gid={id} />)}
      {[[2, 52, 5], [160, 60, 4.5], [98, 34, 4], [30, 30, 3.5]].map(([x, y, r], i) => (
        <path key={i} className="hh-xspark" d={sparkD(x, y, r)} fill="#f5b83d" style={{ animationDelay: -i * 0.45 + "s" }} />
      ))}
    </svg>
  );
}

export function ChristmasScene({ className }: { className?: string }) {
  const id = useSvgId();
  const u = (n: string) => "url(#" + id + n + ")";
  return (
    <svg className={className} viewBox="-110 104 270 200" aria-hidden="true">
      <defs>
        <radialGradient id={id + "gold"} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff4c4" />
          <stop offset="0.5" stopColor="#e9b84a" />
          <stop offset="1" stopColor="#94640f" />
        </radialGradient>
        <radialGradient id={id + "red"} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ff8a8f" />
          <stop offset="0.45" stopColor="#d42a3f" />
          <stop offset="1" stopColor="#860a1c" />
        </radialGradient>
        <linearGradient id={id + "star"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6d2" />
          <stop offset="0.5" stopColor="#f3cf6e" />
          <stop offset="1" stopColor="#c48d26" />
        </linearGradient>
        <linearGradient id={id + "sleigh"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ef3b52" />
          <stop offset="0.55" stopColor="#c8102e" />
          <stop offset="1" stopColor="#7e0918" />
        </linearGradient>
        <linearGradient id={id + "runner"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c48d26" />
          <stop offset="0.5" stopColor="#fff0b8" />
          <stop offset="1" stopColor="#c48d26" />
        </linearGradient>
        <linearGradient id={id + "shade"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={id + "glow"}>
          <stop offset="0" stopColor="#fff1c4" stopOpacity="1" />
          <stop offset="0.35" stopColor="#ffd56b" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffd56b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "snow"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dfe9f6" />
        </linearGradient>
      </defs>

      {/* a low snow drift running left from the sleigh, and the snow mound */}
      <path d="M-110 304C-106 298 -92 294 -68 293C-40 291 -14 289 8 291L8 304Z" fill={u("snow")} />
      <path d="M0 304C2 292 20 286 52 286C92 283 128 284 148 290C156 294 160 298 160 304Z" fill={u("snow")} />

      {/* the tree with its presents (drawn in the scene's own coordinates, moved into place) */}
      <g transform="translate(-84.6 127) scale(0.72)">
      <rect x="255" y="190" width="14" height="22" rx="2" fill="#5a3a1e" />
      {TREE.map((d, i) => (
        <path key={i} d={d} stroke={XT_TONES[i]} strokeWidth={i === 3 ? 1.4 : 1.7} strokeLinecap="round" fill="none" />
      ))}
      <g fill="none" stroke="#f3cf6e" strokeWidth="2" strokeLinecap="round" strokeDasharray="0.1 4.6" opacity="0.95">
        <path d="M240 84Q264 100 286 88" />
        <path d="M222 132Q262 156 304 136" />
        <path d="M206 176Q262 204 322 180" />
      </g>
      {TREE_LIGHTS.map(([x, y], i) => (
        <g key={i} className="hh-fir-light" style={{ animationDelay: -((i * 0.47) % 2.4) + "s" }}>
          <circle cx={x} cy={y} r="5.5" fill={u("glow")} />
          <circle cx={x} cy={y} r="1.4" fill="#fff6dc" />
        </g>
      ))}
      {TREE_ORN.map(([x, y, r, c], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={u(c)} />
          <circle cx={x - r * 0.35} cy={y - r * 0.38} r={r * 0.24} fill="#fff" opacity="0.65" />
        </g>
      ))}
      <circle className="hh-xtree-halo" cx="262" cy="10" r="20" fill={u("glow")} />
      <path d="M262 -4l4 8.4 9.2 1.3-6.6 6.5 1.6 9.1-8.2-4.3-8.2 4.3 1.6-9.1-6.6-6.5 9.2-1.3z" fill={u("star")} stroke="#a8761c" strokeWidth="0.6" />

      {BASE_GIFTS.map((b, i) => <GiftBox key={i} b={b} gid={id} />)}
      </g>

      {/* the sleigh full of presents at the tree's foot, tilted on a diagonal */}
      <g transform="translate(8 170) scale(0.6) rotate(10 90 160)">
        <SleighBody id={id} />
      </g>

      {/* little presents on the drift */}
      {LITTLE_GIFTS.map((b, i) => <GiftBox key={i} b={b} gid={id} />)}

      {/* warm string lights draped along the snow */}
      <path
        d={"M-108 300.4" + LIGHT_SWAGS.map(([x0, x1]) => ` Q${(x0 + x1) / 2} 306 ${x1} 300.4`).join("")}
        fill="none" stroke="#7a5a1e" strokeWidth="0.7" opacity="0.8"
      />
      {STRING_LIGHTS.map((l, i) => (
        <g key={i} className="hh-fir-light" style={{ animationDelay: -((i * 0.53) % 2.4) + "s" }}>
          <circle cx={l.x} cy={l.y} r="4.2" fill={u("glow")} />
          <circle cx={l.x} cy={l.y} r="1.25" fill={l.tone} />
        </g>
      ))}

      {/* gold sparkles */}
      {[[60, 132, 5], [154, 150, 4.5], [40, 212, 4.5], [152, 236, 4], [118, 196, 3.5], [-90, 278, 4], [-48, 272, 3.5], [-8, 262, 4.5], [-104, 258, 3]].map(([x, y, r], i) => (
        <path key={i} className="hh-xspark" d={sparkD(x, y, r)} fill="#ffe7a1" style={{ animationDelay: -i * 0.37 + "s" }} />
      ))}
    </svg>
  );
}
