"use client";

import { useEffect } from "react";
import { startMotion } from "./motion/start";

/** Starts the home page's motion and stops it on unmount; restarts if the motion preference changes. */
export function ScrapbookMotion() {
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = startMotion(calm.matches);
    const restart = () => {
      stop();
      stop = startMotion(calm.matches);
    };
    calm.addEventListener("change", restart);
    return () => {
      calm.removeEventListener("change", restart);
      stop();
    };
  }, []);
  return null;
}
