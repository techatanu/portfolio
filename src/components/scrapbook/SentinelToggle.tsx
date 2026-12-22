"use client";

import { useState } from "react";

type Copy = { plan: string; waiting: string; approved: string; toggle: string };

/** A working demo of the idea: the agent waits, and only "acts" once you approve. */
export function SentinelToggle({ copy }: { copy: Copy }) {
  const [approved, setApproved] = useState(false);
  return (
    <div className="art-term">
      <p>
        <span aria-hidden="true">&gt; </span>
        {copy.plan}
      </p>
      <p className="term-row">
        <button
          type="button"
          role="switch"
          aria-checked={approved}
          aria-label={copy.toggle}
          data-cursor="flip"
          onClick={() => setApproved((v) => !v)}
        />
        <span aria-live="polite" className="term-status">
          {approved ? copy.approved : copy.waiting}
          {approved ? null : <span className="caret" aria-hidden="true" />}
        </span>
      </p>
    </div>
  );
}
