import { work, type Project } from "@content/data";
import { GalleryCard } from "./GalleryCard";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/**
 * The other projects. ScrapbookMotion sets data-mode: "pin" (sideways scroll), "deck" (phone stack)
 * or "grid"; without it the cards are a plain grid.
 */
export function Gallery({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  const count = WORDS[projects.length] ?? String(projects.length);
  return (
    <div className="gallery" data-gallery="" data-mode="grid">
      <div className="gallery-stage">
        <p className="ghost" aria-hidden="true" data-ghost="">
          {work.ghost} {work.ghost}
        </p>
        <h3 className="gallery-title wrap">{work.moreHeading.replace("{n}", count)}</h3>
        <ul className="track" data-track="">
          {projects.map((p, i) => (
            <GalleryCard key={p.slug} project={p} index={i} />
          ))}
        </ul>
      </div>
    </div>
  );
}
