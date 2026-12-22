import { projects, work } from "@content/data";
import { SectionTitle } from "./Letters";
import { Feature } from "./Feature";
import { Gallery } from "./Gallery";

export function Work() {
  const featured = projects.find((p) => p.featured) ?? projects[0];
  return (
    <section id="work" aria-labelledby="work-title" className="work">
      <div className="wrap">
        <SectionTitle id="work-title" title={work.title} aside={work.aside} />
        <Feature project={featured} />
      </div>
      <Gallery projects={projects.filter((p) => p !== featured)} />
    </section>
  );
}
