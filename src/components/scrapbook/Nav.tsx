import { nav, profile } from "@content/data";
import { ThemeButton } from "./ThemeButton";

const TONES = ["a3", "a4", "a1"] as const;

/** Floating nav. On the home page links are in-page anchors (ScrapbookMotion marks the current one). */
export function Nav({ home = false }: { home?: boolean }) {
  const base = home ? "" : "/";
  return (
    <header className="nav">
      <a href={home ? "#home" : "/"} className="nav-logo" aria-label={`${profile.name}, home`} data-magnet="">
        {nav.logo}
      </a>
      <nav aria-label="Primary" className="max-[760px]:w-full">
        <ul>
          {nav.links.map((link, i) => (
            <li key={link.id}>
              <a
                href={`${base}#${link.id}`}
                className="nav-link"
                data-tone={TONES[i % TONES.length]}
                data-nav={link.id}
                data-magnet=""
              >
                <span className="nav-num" aria-hidden="true">
                  {link.num}
                </span>
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href={nav.resume.href}
              download={profile.resumeFileName}
              className="nav-btn nav-resume"
              data-magnet=""
              data-cursor="save ↓"
            >
              {nav.resume.label}
              <span className="nav-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          </li>
          <li>
            <ThemeButton label={nav.themeLabel} names={nav.themeNames} />
          </li>
        </ul>
      </nav>
    </header>
  );
}
