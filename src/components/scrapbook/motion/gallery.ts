import { all, clamp, pageTop } from "./util";

type Mode = "pin" | "deck" | "grid";

/** The project gallery: pinned sideways scroll on larger screens, a sticky card deck on phones. */
export function createGallery(calm: boolean, signal: AbortSignal) {
  const section = document.querySelector<HTMLElement>("[data-gallery]");
  const track = section?.querySelector<HTMLElement>("[data-track]") ?? null;
  const ghost = section?.querySelector<HTMLElement>("[data-ghost]") ?? null;
  const slots = section ? all("[data-card]", section) : [];
  const cards = slots.map((s) => s.querySelector<HTMLElement>(".card")!);

  let mode: Mode = "grid";
  let top = 0;
  let travel = 0;
  let vh = 0;
  let near = false; // on or close to the screen
  let deckTops: number[] = [];
  let heights: number[] = [];

  const reset = () => {
    section?.style.removeProperty("height");
    track?.style.removeProperty("transform");
    slots.forEach((s) => {
      s.style.removeProperty("translate");
      s.style.removeProperty("--stick");
    });
    cards.forEach((c) => {
      c.style.removeProperty("--skew");
      c.style.removeProperty("--shrink");
    });
  };

  // Tabbing to a card that is off to the side (or under the deck) scrolls the page to it.
  section?.addEventListener(
    "focusin",
    (e) => {
      const target = e.target as HTMLElement;
      const i = slots.findIndex((s) => s.contains(target));
      if (i < 0 || mode === "grid" || !target.matches(":focus-visible")) return;
      if (mode === "pin") {
        const box = slots[i].getBoundingClientRect();
        if (box.left >= 0 && box.right <= window.innerWidth && Math.abs(section.getBoundingClientRect().top) < 2)
          return;
        const x = slots[i].offsetLeft - (window.innerWidth - slots[i].offsetWidth) / 2;
        window.scrollTo({ top: top + clamp(x, 0, travel), behavior: "instant" });
      } else {
        window.scrollTo({ top: deckTops[i] - 16, behavior: "instant" });
      }
    },
    { signal },
  );

  return {
    measure() {
      if (!section || !track) return;
      reset();
      vh = window.innerHeight;
      const phone = window.matchMedia("(max-width: 760px)").matches;
      mode = calm ? "grid" : phone ? "deck" : vh >= 640 ? "pin" : "grid";
      section.dataset.mode = mode;
      top = pageTop(section);
      if (mode === "pin") {
        travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
        section.style.height = `${travel + vh}px`;
      }
      if (mode === "deck") {
        const bar = document.querySelector<HTMLElement>(".nav")?.offsetHeight ?? 0;
        let y = pageTop(track);
        heights = slots.map((s) => s.offsetHeight);
        deckTops = heights.map((h) => {
          const at = y;
          y += h + 28;
          return at;
        });
        slots.forEach((s, i) => {
          // A card taller than the screen sticks by its bottom edge, so all of it can be read.
          s.style.setProperty("--stick", `${Math.min(16 + i * 9, vh - bar - heights[i] - 18)}px`);
        });
      }
    },

    update(y: number) {
      if (!section || !track || mode === "grid") return;
      const bottom = top + section.offsetHeight;
      near = y + vh > top - 200 && y < bottom + 200;
      if (!near) return;
      if (mode === "pin") {
        const p = clamp((y - top) / Math.max(1, travel));
        track.style.transform = `translate3d(${(-p * travel).toFixed(1)}px,0,0)`;
        if (ghost) ghost.style.transform = `translate3d(${(-45 + p * 40).toFixed(2)}%,0,0)`;
        return;
      }
      const tops = slots.map((s) => s.getBoundingClientRect().top);
      cards.forEach((card, i) => {
        const next = tops[i + 1];
        const covered = next === undefined ? 0 : clamp((tops[i] + heights[i] - next) / heights[i]);
        card.style.setProperty("--shrink", (1 - covered * 0.07).toFixed(4));
      });
    },

    /** Called by the animation loop: cards float on a sine wave and lean with the scroll speed. */
    float(time: number, speed: number) {
      if (mode !== "pin" || !near) return;
      const skew = clamp(speed / 260, -7, 7).toFixed(2);
      slots.forEach((slot, i) => {
        slot.style.translate = `0 ${(Math.sin(time * 1.3 + i * 1.1) * 11).toFixed(1)}px`;
        cards[i].style.setProperty("--skew", `${skew}deg`);
      });
    },

    destroy() {
      reset();
      if (section) section.dataset.mode = "grid";
    },
  };
}

export type Gallery = ReturnType<typeof createGallery>;
