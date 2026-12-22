import type { Gallery } from "./gallery";
import type { Pointer } from "./pointer";
import { all } from "./util";

const DRIFT = 46; // marquee px per second at rest

/** The one requestAnimationFrame loop: marquees, glyphs, gallery float, cursor. Sleeps in hidden tabs. */
export function createLoop(gallery: Gallery, pointer: Pointer | null) {
  const tapes = all("[data-tape]").map((el) => ({ el, dir: Number(el.dataset.tape), half: 1, x: 0, visible: true }));
  const glyphs = all(".glyphs svg").map((el, i) => ({
    el,
    depth: Number(el.dataset.depth),
    top: Number(el.dataset.top) / 100,
    spin: i % 2 ? 1 : -1,
  }));
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const tape = tapes.find((t) => t.el.parentElement === e.target);
      if (tape) tape.visible = e.isIntersecting;
    }
  });
  tapes.forEach((t) => seen.observe(t.el.parentElement!));

  let vh = 1;
  let showGlyphs = false;
  let raf = 0;
  let last = 0;
  let lastY = 0;
  let speed = 0; // smoothed scroll speed, px per second
  let mx = 0;
  let my = 0;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (dt <= 0) return;
    const time = now / 1000;
    const y = window.scrollY;
    speed += ((y - lastY) / dt - speed) * Math.min(1, dt * 9);
    if (Math.abs(speed) < 1) speed = 0;
    lastY = y;

    for (const t of tapes) {
      if (!t.visible) continue;
      t.x = (t.x + (DRIFT + Math.abs(speed) * 0.35) * dt) % t.half;
      const x = t.dir < 0 ? -t.x : t.x - t.half;
      t.el.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    }

    if (showGlyphs) {
      if (pointer) {
        mx += (pointer.x / window.innerWidth - 0.5 - mx) * 0.08;
        my += (pointer.y / vh - 0.5 - my) * 0.08;
      }
      const span = vh * 1.12;
      for (const g of glyphs) {
        const raw = g.top * vh - y * g.depth;
        const gy = (((raw % span) + span) % span) - vh * 0.06;
        const spin = (y * 0.12 + time * 8) * g.spin;
        g.el.style.transform = `translate3d(${(mx * -60 * g.depth).toFixed(1)}px,${(gy - my * 60 * g.depth).toFixed(1)}px,0) rotate(${spin.toFixed(1)}deg)`;
      }
    }

    gallery.float(time, speed);
    pointer?.tick();
  };

  const wake = () => {
    cancelAnimationFrame(raf);
    if (document.hidden) return;
    last = performance.now();
    lastY = window.scrollY;
    raf = requestAnimationFrame(frame);
  };

  return {
    measure() {
      vh = window.innerHeight;
      showGlyphs = window.matchMedia("(min-width: 1000px)").matches;
      tapes.forEach((t) => (t.half = Math.max(1, t.el.scrollWidth / 2)));
    },
    start(signal: AbortSignal) {
      document.addEventListener("visibilitychange", wake, { signal });
      wake();
    },
    stop() {
      cancelAnimationFrame(raf);
      seen.disconnect();
      tapes.forEach((t) => t.el.style.removeProperty("transform"));
      glyphs.forEach((g) => (g.el.style.transform = `translateY(${g.top * 100}vh)`));
    },
  };
}
