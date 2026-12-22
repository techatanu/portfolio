import type { ReactNode } from "react";
import { Glyphs } from "@/components/scrapbook/Glyphs";
import { Nav } from "@/components/scrapbook/Nav";
import { ScrapbookMotion } from "@/components/scrapbook/ScrapbookMotion";
import "@/styles/scrapbook.css";
import "@/styles/work.css";
import "@/styles/cards.css";
import "@/styles/contact.css";
import "@/styles/cursor.css";

/** The home page. All motion comes from ScrapbookMotion; without it the page is a plain, readable layout. */
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="read-bar" aria-hidden="true" />
      <Glyphs />
      <Nav home />
      <main id="main" data-home="">
        {children}
      </main>
      <ScrapbookMotion />
    </>
  );
}
