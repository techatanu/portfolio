import { all, clamp, pageTop } from "./util";

/** Scroll-driven parts: progress bar, current nav link, hero exit, feature rotation, stepped text, reveals. */
export function createSections(calm: boolean, signal: AbortSignal) {
  const bar = document.querySelector<HTMLElement>(".read-bar");
  const hero = document.querySelector<HTMLElement>(".hero");
  const links = all("[data-nav]").map((link) => ({
    link,
    section: document.getElementById(link.dataset.nav!)!,
    top: 0,
  }));
  const progress = calm ? [] : all("[data-progress]").map((el) => ({ el, top: 0, height: 0 }));
  const steps = calm
    ? []
    : all("[data-steps]").map((el) => ({ el, items: all("[data-step]", el), top: 0, height: 0, done: -1 }));

  let vh = 0;
  let max = 1;
  let current: HTMLElement | null = null;

  // Titles and stickers play once when they come into view; card loops run only while visible.
  const reveal = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add("in");
        reveal.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  all("[data-reveal]").forEach((el) => reveal.observe(el));
  const live = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.toggleAttribute("data-live", e.isIntersecting);
  });
  all("[data-card]").forEach((el) => live.observe(el));
  signal.addEventListener("abort", () => {
    reveal.disconnect();
    live.disconnect();
  });

  return {
    measure() {
      vh = window.innerHeight;
      max = Math.max(1, document.documentElement.scrollHeight - vh);
      links.forEach((l) => (l.top = pageTop(l.section)));
      for (const s of [...progress, ...steps]) {
        s.top = pageTop(s.el);
        s.height = s.el.offsetHeight;
      }
    },

    update(y: number) {
      if (bar) bar.style.transform = `scaleX(${clamp(y / max)})`;

      let active: HTMLElement | null = null;
      for (const l of links) if (l.top <= y + vh * 0.45) active = l.link;
      if (active !== current) {
        current?.removeAttribute("aria-current");
        active?.setAttribute("aria-current", "location");
        current = active;
      }
      if (calm) return;

      if (hero && y < vh * 1.4) hero.style.setProperty("--out", clamp((y - 20) / (vh * 0.9)).toFixed(4));
      for (const p of progress) {
        if (y + vh < p.top || y > p.top + p.height) continue;
        p.el.style.setProperty("--p", clamp((y + vh - p.top) / (vh + p.height)).toFixed(4));
      }
      for (const s of steps) {
        // Starts as the block enters the lower part of the screen, ends when its end is comfortably in view.
        const start = s.top - vh * 0.82;
        const end = Math.max(start + 120, s.top + s.height - vh * 0.72);
        const count = Math.round(clamp((y - start) / (end - start)) * s.items.length);
        if (count === s.done) continue;
        s.items.forEach((item, i) => item.classList.toggle("on", i < count));
        s.done = count;
      }
    },

    destroy() {
      current?.removeAttribute("aria-current");
      hero?.style.removeProperty("--out");
      progress.forEach((p) => p.el.style.removeProperty("--p"));
    },
  };
}
