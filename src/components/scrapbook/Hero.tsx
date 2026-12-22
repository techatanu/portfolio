import type { CSSProperties } from "react";
import Link from "next/link";
import { hero, profile, quickView } from "@content/data";
import { RoleRotator } from "./RoleRotator";

/** How each ransom tile leaves when the hero scrolls away: x, y (vw / vh) and spin (deg). */
const EXITS = [
  [-38, -20, -140],
  [-16, -46, 110],
  [6, -34, -90],
  [22, -52, 160],
  [44, -16, 120],
];

export function Hero() {
  return (
    <section id="home" aria-labelledby="home-title" className="hero" data-trail="">
      <div className="wrap">
        <h1 id="home-title" className="sr-only">
          {profile.name}
        </h1>
        <p className="hero-note">{hero.note}</p>
        <div className="tiles" aria-hidden="true">
          {hero.tiles.map((letter, i) => {
            const [x, y, r] = EXITS[i % EXITS.length];
            return (
              <span
                key={i}
                className="tile-slot"
                data-tile=""
                data-cursor="poke"
                style={{ "--i": i, "--ex": `${x}vw`, "--ey": `${y}vh`, "--er": `${r}deg` } as CSSProperties}
              >
                <span className={`tile tile-${i + 1}`}>{letter}</span>
              </span>
            );
          })}
        </div>
        <p className="surname" aria-hidden="true">
          <span>{hero.surname}</span>
        </p>

        <div className="hero-cols">
          <div className="hero-left">
            <p className="hero-role">
              <span className="hero-lead">{hero.roleLead}</span> <RoleRotator roles={hero.roles} />
            </p>
            <a className="status" href={`mailto:${profile.email}`} data-cursor="say hi">
              <span className="status-dot" aria-hidden="true" />
              {hero.badge}
              <span aria-hidden="true">✉</span>
            </a>
            <p className="hero-box">{hero.summary}</p>
            <p className="hero-actions">
              <a href="#work" className="blk" data-magnet="">
                {hero.workCta}
              </a>
              <a
                href={profile.resumeUrl}
                download={profile.resumeFileName}
                className="oval"
                data-magnet=""
                data-cursor="save ↓"
              >
                {hero.resumeCta}
              </a>
              <Link href={quickView.href} className="ink-link">
                {hero.quickCta} →
              </Link>
            </p>
          </div>

          <div className="hero-right">
            <div className="photo-exit">
              <figure className="polaroid" data-photo="" data-cursor="poke">
                <span className="strip strip-l" aria-hidden="true" />
                <span className="strip strip-r" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, one pre-sized file */}
                <img
                  src="/images/atanu.jpg"
                  alt={hero.portraitAlt}
                  width={651}
                  height={938}
                  fetchPriority="high"
                  decoding="async"
                />
                <figcaption>{hero.photoCaption}</figcaption>
              </figure>
            </div>
            <svg className="squiggle" viewBox="0 0 300 40" aria-hidden="true">
              <path
                pathLength={1}
                d="M4 24c18-22 32-22 42-4s24 18 36-2 26-16 36 2 26 16 38-2 24-16 36 2 24 16 38-2 34-14 62-2"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
