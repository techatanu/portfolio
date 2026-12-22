"use client";

import { useEffect, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { THEME_COLOR, THEME_KEY, type Theme } from "@/lib/theme";

const current = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

const syncChrome = () => {
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.setAttribute("content", THEME_COLOR[current()]);
  });
};

/** Sun / moon button. The new theme expands from the button as a circle where View Transitions exist. */
export function ThemeButton({ label, names }: { label: string; names: Record<Theme, string> }) {
  const pathname = usePathname();
  useEffect(syncChrome, [pathname]);

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next: Theme = current() === "light" ? "dark" : "light";
    const apply = () => {
      root.dataset.theme = next;
      syncChrome();
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Storage blocked: the theme still changes for this visit.
      }
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !document.startViewTransition) return apply();

    const box = e.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document
      .startViewTransition(apply)
      .ready.then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {}); // Skipped transition (tab hidden, quick double click): the theme is already applied.
  };

  return (
    <button
      type="button"
      className="nav-btn nav-theme"
      aria-label={label}
      onClick={toggle}
      data-magnet=""
      data-cursor="flip"
    >
      <span className="to-light">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4M4.6 4.6l2.8 2.8M16.6 16.6l2.8 2.8M19.4 4.6l-2.8 2.8M7.4 16.6l-2.8 2.8" />
        </svg>
        <span className="nav-word">{names.light}</span>
      </span>
      <span className="to-dark">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.5 14.6A9 9 0 0 1 9.4 3.5a9 9 0 1 0 11.1 11.1Z" />
        </svg>
        <span className="nav-word">{names.dark}</span>
      </span>
    </button>
  );
}
