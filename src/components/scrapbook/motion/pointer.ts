import { all, clamp } from "./util";

const SHAPES = ["✶", "✚", "●", "▲", "◆"];
const TONES = ["--a1", "--a2", "--a4", "--a3"];
const REACH = 200; // px around the pointer in which hero tiles are pushed away

/** Mouse-only extras: label, repelled tiles, 3D tilts, magnets, glyph trail and click burst. */
export function createPointer(signal: AbortSignal) {
  const label = document.createElement("div");
  label.className = "cursor-label";
  label.setAttribute("aria-hidden", "true");
  document.body.append(label);

  const tiles = all("[data-tile]").map((el) => ({ el, x: 0, y: 0 }));
  const photo = document.querySelector<HTMLElement>("[data-photo]");
  const hero = document.querySelector<HTMLElement>(".hero");
  const sparks = new Set<HTMLElement>();

  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let lx = pointer.x;
  let ly = pointer.y;
  let inside = false;
  let moved = false;
  let over: Element | null = null;
  let magnet: HTMLElement | null = null;
  let card: HTMLElement | null = null;
  let trailX = 0;
  let trailY = 0;
  let sparkCount = 0;

  const spark = (x: number, y: number, dx: number, dy: number, ms: number) => {
    const el = document.createElement("span");
    const n = sparkCount++;
    el.className = "spark";
    el.setAttribute("aria-hidden", "true");
    el.textContent = SHAPES[n % SHAPES.length];
    el.style.cssText = `left:${x - 9}px;top:${y - 9}px;color:var(${TONES[n % TONES.length]})`;
    document.body.append(el);
    sparks.add(el);
    el.animate(
      [
        { transform: "scale(1.3)", opacity: 1 },
        { opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px,${dy}px) rotate(${dx * 3}deg) scale(.5)`, opacity: 0 },
      ],
      { duration: ms, easing: "ease-out" },
    ).onfinish = () => {
      el.remove();
      sparks.delete(el);
    };
  };

  const labelFor = (el: Element | null) => {
    const hit = el?.closest<HTMLElement>("[data-cursor], a");
    if (!hit) return "";
    return hit.dataset.cursor ?? (hit.getAttribute("target") === "_blank" ? "open ↗" : "go →");
  };

  const tilt = (el: HTMLElement, degrees: number) => {
    const b = el.getBoundingClientRect();
    const px = clamp((pointer.x - b.left) / b.width) - 0.5;
    const py = clamp((pointer.y - b.top) / b.height) - 0.5;
    el.style.setProperty("--ry", `${(px * degrees).toFixed(1)}deg`);
    el.style.setProperty("--rx", `${(-py * degrees).toFixed(1)}deg`);
  };
  const flat = (el: HTMLElement | null) => {
    el?.style.removeProperty("--rx");
    el?.style.removeProperty("--ry");
  };

  /** Runs when the pointer moves to another element. */
  const enter = (el: Element | null) => {
    over = el;
    const text = labelFor(el);
    if (text) label.textContent = text;
    label.toggleAttribute("data-on", !!text);

    const nextMagnet = el?.closest<HTMLElement>("[data-magnet]") ?? null;
    if (nextMagnet !== magnet) magnet?.style.removeProperty("translate");
    magnet = nextMagnet;

    const nextCard = el?.closest("[data-card]")?.querySelector<HTMLElement>(".card") ?? null;
    if (nextCard !== card) flat(card);
    card = nextCard;
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!inside) {
        lx = e.clientX;
        ly = e.clientY;
      }
      inside = moved = true;
      if (e.target !== over) enter(e.target as Element);
    },
    { passive: true, signal },
  );
  document.documentElement.addEventListener(
    "pointerleave",
    () => {
      inside = false;
      moved = true;
      enter(null);
    },
    { signal },
  );
  window.addEventListener(
    "click",
    (e) => {
      if (!e.detail) return; // keyboard "clicks" have no position
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = 60 + (i % 3) * 22;
        spark(e.clientX, e.clientY, Math.cos(a) * r, Math.sin(a) * r, 620);
      }
    },
    { signal },
  );

  return Object.assign(pointer, {
    tick() {
      if (inside) {
        lx += (pointer.x + 18 - lx) * 0.25;
        ly += (pointer.y + 22 - ly) * 0.25;
        // Flip to the other side near the right edge so the label never leaves the screen.
        const x = Math.min(lx, window.innerWidth - 110);
        label.style.transform = `translate3d(${x.toFixed(1)}px,${ly.toFixed(1)}px,0) rotate(-3deg)`;
      }

      // Tiles ease towards their pushed (or resting) place for as long as the hero is on screen.
      if (hero && window.scrollY < hero.offsetHeight) {
        const boxes = tiles.map((t) => t.el.getBoundingClientRect());
        tiles.forEach((t, i) => {
          const b = boxes[i];
          const dx = b.left + b.width / 2 - t.x - pointer.x;
          const dy = b.top + b.height / 2 - t.y - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          const push = inside && d < REACH ? (1 - d / REACH) * 46 : 0;
          t.x += ((dx / d) * push - t.x) * 0.14;
          t.y += ((dy / d) * push - t.y) * 0.14;
          t.el.style.translate = `${t.x.toFixed(1)}px ${t.y.toFixed(1)}px`;
        });
        if (moved && photo) {
          if (inside && photo.contains(over)) tilt(photo, 26);
          else flat(photo);
        }
      }
      if (!moved) return;
      moved = false;

      if (card) tilt(card, 14);
      if (magnet) {
        const b = magnet.getBoundingClientRect();
        const [ox = 0, oy = 0] = magnet.style.translate.split(" ").map((v) => parseFloat(v) || 0);
        const x = clamp((pointer.x - (b.left + b.width / 2 - ox)) * 0.22, -10, 10);
        const y = clamp((pointer.y - (b.top + b.height / 2 - oy)) * 0.3, -8, 8);
        magnet.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      }
      if (over?.closest("[data-trail]") && Math.hypot(pointer.x - trailX, pointer.y - trailY) > 90) {
        trailX = pointer.x;
        trailY = pointer.y;
        spark(trailX, trailY, (sparkCount % 2 ? 1 : -1) * 14, 34, 800);
      }
    },

    destroy() {
      label.remove();
      sparks.forEach((s) => s.remove());
      tiles.forEach((t) => t.el.style.removeProperty("translate"));
      magnet?.style.removeProperty("translate");
      flat(card);
      flat(photo);
    },
  });
}

export type Pointer = ReturnType<typeof createPointer>;
