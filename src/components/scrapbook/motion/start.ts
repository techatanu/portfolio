import { createGallery } from "./gallery";
import { createLoop } from "./loop";
import { createPointer } from "./pointer";
import { createSections } from "./sections";

/**
 * Wires the page: one passive scroll listener (throttled to a frame) writes CSS variables, and one
 * animation loop moves the marquees, glyphs and cursor. `calm` = prefers-reduced-motion: only the
 * progress bar and the current nav link stay active. Returns a clean-up function.
 */
export function startMotion(calm: boolean): () => void {
  const root = document.documentElement;
  const abort = new AbortController();
  const { signal } = abort;
  root.dataset.motion = calm ? "calm" : "on";
  root.classList.remove("no-anim");

  const sections = createSections(calm, signal);
  const gallery = createGallery(calm, signal);
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const pointer = !calm && fine ? createPointer(signal) : null;
  const loop = calm ? null : createLoop(gallery, pointer);

  let queued = 0;
  const update = () => {
    queued = 0;
    gallery.update(window.scrollY);
    sections.update(window.scrollY);
  };
  const queue = () => {
    queued ||= requestAnimationFrame(update);
  };

  let settle = 0;
  const measure = () => {
    if (signal.aborted) return;
    gallery.measure();
    sections.measure();
    loop?.measure();
    update();
  };

  window.addEventListener("scroll", queue, { passive: true, signal });
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(measure, 120);
    },
    { signal },
  );

  measure();
  // The gallery only gets its real height here, so a #contact link has to be re-aimed once.
  const aim = () => {
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: "instant" });
  };
  aim();
  const before = root.scrollHeight;
  document.fonts.ready.then(() => {
    measure();
    if (!signal.aborted && root.scrollHeight !== before) aim();
  });
  loop?.start(signal);

  return () => {
    abort.abort();
    cancelAnimationFrame(queued);
    window.clearTimeout(settle);
    sections.destroy();
    gallery.destroy();
    loop?.stop();
    pointer?.destroy();
    delete root.dataset.motion;
  };
}
