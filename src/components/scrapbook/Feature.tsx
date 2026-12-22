import Link from "next/link";
import { work, type Project } from "@content/data";
import { copy } from "@/lib/content";
import { Receipt } from "./Receipt";

/** Original icon: an exam sheet whose three questions are graded easy / medium / hard. */
function ExamIcon() {
  return (
    <svg className="feature-icon" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="9" y="5" width="46" height="54" fill="var(--white)" stroke="var(--black)" strokeWidth="4" />
      <path d="M17 19h16M17 32h16M17 45h16" stroke="var(--black)" strokeWidth="4" />
      <rect x="39" y="14" width="9" height="9" fill="var(--a1)" stroke="var(--black)" strokeWidth="2.5" />
      <rect x="39" y="27" width="9" height="9" fill="var(--a4)" stroke="var(--black)" strokeWidth="2.5" />
      <rect x="39" y="40" width="9" height="9" fill="var(--a2)" stroke="var(--black)" strokeWidth="2.5" />
    </svg>
  );
}

/** 16-point starburst for the badge. */
const BURST = Array.from({ length: 32 }, (_, i) => {
  const r = i % 2 ? 38 : 50;
  const a = (i / 32) * Math.PI * 2;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");

export function Feature({ project: p }: { project: Project }) {
  const role = copy(p.role);
  const problem = copy(p.problem);
  const hasReceipt = work.receipt.slug === p.slug;
  return (
    <article className="feature" data-progress="">
      {hasReceipt ? (
        <p className="burst">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <polygon points={BURST} />
          </svg>
          <span>
            <b>{work.featureBadge.big}</b> {work.featureBadge.small}
          </span>
        </p>
      ) : null}
      <div className="feature-main">
        <div className="feature-head">
          <ExamIcon />
          <h3>{p.title}</h3>
        </div>
        <p className="feature-lead">{p.oneLiner}</p>
        {problem ? <p>{problem}</p> : null}
        {role ? <p className="feature-role">{role}</p> : null}
        <p className="feature-stack">{p.stack.join(" · ")}</p>
        <p className="feature-actions">
          {p.live ? (
            <a href={p.live} target="_blank" rel="noreferrer" className="blk" data-magnet="">
              {work.live}
            </a>
          ) : null}
          <a href={p.repo} target="_blank" rel="noreferrer" className="blk blk-2" data-magnet="">
            {work.code}
          </a>
          <Link href={`/projects/${p.slug}/`} className="blk blk-3" data-magnet="">
            {work.caseStudy}
          </Link>
        </p>
      </div>
      {hasReceipt ? <Receipt /> : null}
    </article>
  );
}
