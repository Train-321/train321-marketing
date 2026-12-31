"use client";

// Small New Year pieces for the sections below the hero, on every page with the look.

import { useEffect, useRef, useState } from "react";
import { startFireworks, type Spot } from "./engine";
import "./newyear.css";

/**
 * White & gold: real curled ribbons at a light section's edges. They drop in
 * once, when the section comes into view. `look` keeps neighbouring sections
 * from being the same:
 *   (none)   both top corners
 *   "flip"   both top corners, mirrored
 *   "corner" just the first curl in each corner, for a heading on the left
 *   "ends"   top right, and one curl bottom left
 */
export function Ribbons({ look }: { look?: "flip" | "corner" | "ends" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        o.disconnect();
        setShown(true);
      },
      { threshold: 0.2 }
    );
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={ref} className={`ny-ribs${look ? ` ny-ribs--${look}` : ""}${shown ? " is-in" : ""}`} aria-hidden="true">
      <span className="ny-rib ny-rib--l" />
      <span className="ny-rib ny-rib--r" />
    </div>
  );
}

const bandSpots = (w: number, h: number): Spot[] =>
  window.innerWidth >= 992
    ? [
        [w * 0.97, h * 0.26, 380],
        [w * 0.015, h * 0.34, 330],
        [w * 0.5, h * 0.03, 280]
      ]
    : [
        [w * 0.86, h * 0.1, 230],
        [w * 0.1, h * 0.42, 210]
      ];

/** Fireworks behind a dark band. */
export function BandFireworks({ spots = bandSpots }: { spots?: (w: number, h: number) => Spot[] }) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => (layer.current ? startFireworks(layer.current, spots, { every: 3000 }) : undefined), [spots]);
  return <div ref={layer} className="ny-fx ny-fx--band" aria-hidden="true" />;
}
