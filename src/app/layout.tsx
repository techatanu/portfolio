import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { nav, profile, seo, skills } from "@content/data";
import { JsonLd } from "@/components/seo/JsonLd";
import { bootScript, THEME_COLOR } from "@/lib/theme";
import "./globals.css";

// Self-hosted latin subsets: Anton and Space Mono (OFL), Permanent Marker (Apache 2.0).
const anton = localFont({ src: "./fonts/Anton-latin.woff2", weight: "400", variable: "--font-anton", display: "swap" });
const marker = localFont({
  src: "./fonts/PermanentMarker-latin.woff2",
  weight: "400",
  variable: "--font-marker",
  display: "swap",
});
const spaceMono = localFont({
  src: [
    { path: "./fonts/SpaceMono-400-latin.woff2", weight: "400" },
    { path: "./fonts/SpaceMono-700-latin.woff2", weight: "700" },
  ],
  variable: "--font-space-mono",
  display: "swap",
});

const mlGroup = skills.find((g) => g.group === "Machine Learning & AI")?.items ?? [];

export const metadata: Metadata = {
  metadataBase: new URL(profile.domain),
  title: { default: seo.title, template: "%s" },
  description: seo.description,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: profile.domain }],
  creator: profile.name,
  keywords: [profile.name, "AI/ML Engineer", "Full-Stack Developer", "AI internship", ...mlGroup],
  openGraph: {
    type: "website",
    url: "/",
    siteName: profile.name,
    title: seo.title,
    description: seo.description,
    locale: "en_IN",
    images: [seo.ogImage],
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [seo.ogImage] },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR.dark,
  colorScheme: "dark light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The boot script changes <html> before React hydrates it, hence suppressHydrationWarning.
    <html
      lang="en"
      data-theme="dark"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${anton.variable} ${marker.variable} ${spaceMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <JsonLd />
        <a href="#main" className="skip-link">
          {nav.skipLink}
        </a>
        {/* Each route group renders its own <main id="main">: (home) for /, (pages) for the rest. */}
        {children}
      </body>
    </html>
  );
}
