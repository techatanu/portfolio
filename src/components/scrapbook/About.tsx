import type { CSSProperties } from "react";
import { about, skills } from "@content/data";
import { SectionTitle } from "./Letters";

const known = new Set(skills.flatMap((g) => g.items));

export function About() {
  // Only real skills can become stickers: a typo here should not invent one.
  const stickers = about.skills.filter((s) => known.has(s));
  return (
    <section id="about" aria-labelledby="about-title" className="about">
      <div className="wrap">
        <SectionTitle id="about-title" title={about.title} aside={about.aside} />
        <div className="about-cols">
          <div className="about-text" data-steps="read">
            {about.text.map((paragraph, i) => (
              <p key={i}>
                {paragraph.map((part, j) => {
                  const words = part.text.split(" ").map((word, k) => (
                    <span key={k}>
                      {k > 0 ? " " : null}
                      <span className="word" data-step="">
                        {word}
                      </span>
                    </span>
                  ));
                  return (
                    <span key={j}>
                      {j > 0 ? " " : null}
                      {part.mark ? <mark data-tone={part.mark}>{words}</mark> : words}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
          <div className="about-skills">
            <h3 className="skills-title">{about.skillsTitle}</h3>
            <ul className="stickers" data-reveal="">
              {stickers.map((skill, i) => (
                <li key={skill} className={`sticker sticker-${(i % 5) + 1}`} style={{ "--i": i } as CSSProperties}>
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
