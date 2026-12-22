import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { cardArt, work, type Project } from "@content/data";
import { copy } from "@/lib/content";
import { CryArt, DefaultArt, FlightArt, PulseArt, RushArt } from "./CardArt";
import { SentinelToggle } from "./SentinelToggle";

type Look = { look: string; art: ReactNode; bar?: string; tag?: string };

/** Each project's own card. A project without an entry gets the default look. */
const LOOKS: Record<string, Look> = {
  "infant-cry-classifier": { look: "bubble", art: <CryArt /> },
  meditrack: { look: "window", art: <PulseArt />, bar: cardArt.windowTitle },
  "flight-delay-risk": { look: "board", art: <FlightArt /> },
  "uber-dashboard": { look: "pink", art: <RushArt /> },
  sentinel: { look: "term", art: <SentinelToggle copy={cardArt.sentinel} />, tag: cardArt.sentinel.tag },
};

const TILTS = [-2.5, 2, -1.5, 3, -2];

export function GalleryCard({ project: p, index }: { project: Project; index: number }) {
  const { look, art, bar, tag } = LOOKS[p.slug] ?? { look: "plain", art: <DefaultArt /> };
  const headline = copy(p.headline);
  return (
    <li className="slot" data-card="" style={{ "--tilt": `${TILTS[index % TILTS.length]}deg` } as CSSProperties}>
      <article className={`card card-${look}`}>
        {bar ? (
          <p className="card-bar" aria-hidden="true">
            {bar} <span>_ □ ×</span>
          </p>
        ) : null}
        <div className="card-in">
          <div className="card-art">{art}</div>
          {tag ? <p className="card-tag">{tag}</p> : null}
          <h4>{p.title}</h4>
          <p>{p.oneLiner}</p>
          {headline ? <p className="card-result">{headline}</p> : null}
          <p className="card-stack">{p.stack.join(" · ")}</p>
          <p className="card-links">
            <Link href={`/projects/${p.slug}/`}>
              {work.caseStudy}
              <span className="sr-only">: {p.title}</span>
            </Link>
            <a href={p.repo} target="_blank" rel="noreferrer">
              {work.code}
              <span className="sr-only">: {p.title}</span>
            </a>
            {p.live ? (
              <a href={p.live} target="_blank" rel="noreferrer">
                {work.live}
                <span className="sr-only">: {p.title}</span>
              </a>
            ) : null}
          </p>
        </div>
      </article>
    </li>
  );
}
