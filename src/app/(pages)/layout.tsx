import type { ReactNode } from "react";
import { Nav } from "@/components/scrapbook/Nav";

/** Plain pages (quick view, case studies): the home page's look, but calm. No scroll or pointer effects. */
export default function PagesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Nav />
      <main id="main" className="pt-10 pb-24 min-[761px]:pt-32 print:pt-0">
        {children}
      </main>
    </>
  );
}
