"use client";

import { useEffect, useState } from "react";

/** Cycles through the roles every 1.8 s. All roles share one grid cell, so the space never changes. */
export function RoleRotator({ roles }: { roles: readonly string[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setActive((n) => (n + 1) % roles.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [roles.length]);

  return (
    <>
      <span className="sr-only">{roles.join(" ")}</span>
      <span className="roles" aria-hidden="true">
        {roles.map((role, i) => (
          <span key={role} className="role" data-on={i === active ? "" : undefined}>
            <span>{role}</span>
          </span>
        ))}
      </span>
    </>
  );
}
