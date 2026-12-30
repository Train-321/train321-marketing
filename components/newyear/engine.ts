// New Year look — the moving parts: photo fireworks and a little gold confetti.
// Plain DOM / canvas, started and stopped by the components next to it. Both
// run only while their area is on screen and the tab is visible, and move
// nothing but transform and opacity. Under prefers-reduced-motion the
// fireworks are a few still bursts and there is no confetti.

const IMG = "/img/newyear";
export const nyImg = (name: string) => `${IMG}/${name}.webp`;

const BURSTS = [1, 2, 3, 4].map((n) => nyImg(`firework-${n}`));

/** x, y (centre) and size in px inside the layer; `rise` = how far below the spark starts (default: the bottom). */
export type Spot = [x: number, y: number, size: number, rise?: number];

export type FireworkOptions = {
  /** Average ms between two bursts. */
  every?: number;
  /** A spark climbs before each burst. */
  trail?: boolean;
  /** Light on the water under a burst (night scene only). */
  shine?: (x: number, width: number) => boolean;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const reduced = () => Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
/** Resolves when the animation ends or is cancelled. */
const ended = (a: Animation) => a.finished.then(() => undefined, () => undefined);

const span = (className: string, style: Partial<CSSStyleDeclaration>) => {
  const n = document.createElement("span");
  n.className = className;
  Object.assign(n.style, style);
  return n;
};

let bursts: Promise<HTMLImageElement[]> | null = null;
/** The four photos, decoded once and kept, so a burst never opens on an empty picture or loads one again. */
const loadBursts = () =>
  (bursts ??= Promise.all(
    BURSTS.map((src) => {
      const i = new Image();
      i.src = src;
      return i.decode().then(() => i, () => i);
    })
  ));

/** Runs fireworks in `layer`; `spots` is asked again for every burst, so it follows resizes. */
export function startFireworks(layer: HTMLElement, spots: (w: number, h: number) => Spot[], options: FireworkOptions = {}): () => void {
  const { every = 1500, trail = true, shine } = options;
  let on = false;
  let stopped = false;
  let turn = 0;
  let timer = 0;
  let watcher: IntersectionObserver | null = null;

  const fire = async (still = false) => {
    const w = layer.clientWidth;
    const h = layer.clientHeight;
    const list = spots(w, h);
    if (!list.length) return;
    const [x, y, size, rise] = list[turn % list.length];
    const src = BURSTS[(turn * 3 + (turn >> 2)) % BURSTS.length];
    turn += 1;

    if (!still && trail) {
      const from = rise ? y + rise : h - 80;
      const spark = span("ny-trail", { left: `${x}px`, top: "0" });
      layer.append(spark);
      await ended(
        spark.animate(
          [
            { transform: `translateY(${from}px)`, opacity: 0 },
            { opacity: 0.9, offset: 0.2 },
            { transform: `translateY(${y}px) scaleY(0.4)`, opacity: 0.15 }
          ],
          { duration: Math.max(300, 620 + (from - y) * 0.6), easing: "cubic-bezier(0.2, 0.65, 0.35, 1)" }
        )
      );
      spark.remove();
      if (stopped) return;
    }

    const burst = span("ny-boom", { left: `${x}px`, top: `${y}px` });
    burst.style.setProperty("--s", `${size}px`);
    const flash = document.createElement("i");
    const photo = document.createElement("img");
    photo.alt = "";
    photo.src = src;
    burst.append(flash, photo);
    layer.append(burst);
    if (still) {
      photo.style.opacity = "0.8";
      return;
    }

    if (shine?.(x, w)) {
      const light = span("ny-shine", { left: `${x - size * 0.55}px`, width: `${size * 1.1}px` });
      layer.append(light);
      ended(light.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.14 }, { opacity: 0 }], { duration: 2600, easing: "ease-out" })).then(() => light.remove());
    }
    const r = rand(-24, 24);
    flash.animate(
      [
        { transform: "scale(0.1)", opacity: 1 },
        { transform: "scale(1)", opacity: 0 }
      ],
      { duration: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
    );
    await ended(
      photo.animate(
        [
          { transform: `rotate(${r}deg) scale(0.05)`, opacity: 0, easing: "cubic-bezier(0.12, 0.8, 0.25, 1)" },
          { opacity: 1, offset: 0.05 },
          { transform: `rotate(${r}deg) scale(0.97)`, opacity: 1, offset: 0.36, easing: "linear" },
          { opacity: 0.82, offset: 0.56 },
          { transform: `translateY(20px) rotate(${r}deg) scale(1.06)`, opacity: 0 }
        ],
        { duration: rand(3300, 4100) }
      )
    );
    burst.remove();
  };

  const loop = () => {
    if (!on) return;
    if (!document.hidden) void fire();
    timer = window.setTimeout(loop, every * rand(0.75, 1.3));
  };

  void loadBursts().then(() => {
    if (stopped) return;
    if (reduced()) {
      for (let i = 0; i < 3; i++) void fire(true);
      return;
    }
    watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting === on) return;
        on = entry.isIntersecting;
        window.clearTimeout(timer);
        if (on) loop();
      },
      { rootMargin: "60px" }
    );
    watcher.observe(layer);
  });

  return () => {
    stopped = true;
    on = false;
    window.clearTimeout(timer);
    watcher?.disconnect();
    layer.replaceChildren();
  };
}

type Piece = { x: number; y: number; w: number; h: number; v: number; sway: number; p: number; a: number; va: number; f: number; vf: number; curl: boolean; k: number };

/**
 * Gold confetti: few pieces, slow, turning in the light. They fade out over
 * `quiet` (the text and photo), so nothing ever falls across the content.
 */
export function startConfetti(canvas: HTMLCanvasElement, count: number, quiet: Element | null): () => void {
  const c = canvas.getContext("2d");
  if (!c || !count || reduced()) return () => undefined;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  let w = 0;
  let h = 0;
  let calm: [number, number, number, number] | null = null;
  let on = false;
  let frame = 0;
  let last = 0;

  const fit = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    if (quiet) {
      const q = quiet.getBoundingClientRect();
      const o = canvas.getBoundingClientRect();
      calm = [q.left - o.left - 14, q.right - o.left + 14, q.top - o.top - 70, q.bottom - o.top + 10];
    }
  };
  fit();
  const sizes = new ResizeObserver(fit);
  sizes.observe(canvas);

  const piece = (y: number): Piece => ({
    x: rand(0, w),
    y,
    w: rand(4, 7.5),
    h: rand(8, 14),
    v: rand(20, 42),
    sway: rand(8, 22),
    p: rand(0, 6.3),
    a: rand(0, 6.3),
    va: rand(-0.7, 0.7),
    f: rand(0, 6.3),
    vf: rand(1.1, 2.6),
    curl: Math.random() < 0.16,
    k: 0
  });
  const pieces = Array.from({ length: count }, () => piece(rand(-h * 0.1, h * 0.85)));
  const gold = (t: number) => `rgb(${Math.round(176 + 79 * t)},${Math.round(124 + 110 * t)},${Math.round(46 + 134 * t)})`;

  const draw = (now: number) => {
    if (!on) return;
    frame = requestAnimationFrame(draw);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    pieces.forEach((q, i) => {
      q.y += q.v * dt;
      q.p += dt * 0.9;
      q.a += q.va * dt;
      q.f += q.vf * dt;
      if (q.y > h - 60) {
        pieces[i] = piece(-16);
        return;
      }
      const hush = calm && q.x > calm[0] && q.x < calm[1] && q.y > calm[2] && q.y < calm[3] ? 0 : 1;
      q.k += (hush - q.k) * Math.min(1, dt * 3);
      const turnLight = Math.cos(q.f);
      c.save();
      c.translate(q.x + Math.sin(q.p) * q.sway, q.y);
      c.rotate(q.a);
      c.globalAlpha = Math.max(0, Math.min(1, (h - 60 - q.y) / 130, (q.y + 20) / 40) * 0.92 * q.k);
      if (q.curl) {
        c.strokeStyle = gold(0.5 + 0.5 * turnLight);
        c.lineWidth = 2.2;
        c.lineCap = "round";
        c.beginPath();
        for (let j = 0; j <= 28; j++) c.lineTo(Math.sin(j * 0.34 + q.f) * 3.4, (j - 14) * 0.62);
        c.stroke();
      } else {
        c.scale(1, Math.max(0.12, Math.abs(turnLight)));
        c.fillStyle = gold(0.25 + 0.75 * Math.abs(turnLight) * (turnLight > 0 ? 1 : 0.55));
        c.fillRect(-q.w / 2, -q.h / 2, q.w, q.h);
      }
      c.restore();
    });
  };

  const watcher = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === on) return;
    on = entry.isIntersecting;
    last = 0;
    cancelAnimationFrame(frame);
    if (on) frame = requestAnimationFrame(draw);
  });
  watcher.observe(canvas);

  return () => {
    on = false;
    cancelAnimationFrame(frame);
    watcher.disconnect();
    sizes.disconnect();
  };
}
