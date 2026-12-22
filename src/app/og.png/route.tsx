import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { hero, profile } from "@content/data";

// Served as /og.png (not the opengraph-image convention): the static export would write
// that file without an extension, and GitHub Pages would serve it as octet-stream.
export const dynamic = "force-static";

const size = { width: 1200, height: 630 };
const BLACK = "#0a0612";
const TILES = [
  { bg: "#e9def7", fg: BLACK, font: "Anton", tilt: -5, w: 150 },
  { bg: "#ffc247", fg: BLACK, font: "Marker", tilt: 4, w: 160 },
  { bg: "#35e0ff", fg: BLACK, font: "Marker", tilt: -3, w: 180 },
  { bg: "#ff4fa3", fg: BLACK, font: "Anton", tilt: 5, w: 160 },
  { bg: "#4a22c9", fg: "#35e0ff", font: "Mono", tilt: -4, w: 160 },
];

const font = (file: string) => readFile(path.join(process.cwd(), "src/app/fonts/og", file));

/** 1200x630 share card: the ransom-note name, role and availability on the dark grid. */
export async function GET() {
  const [anton, marker, mono] = await Promise.all([
    font("Anton.woff"),
    font("PermanentMarker.woff"),
    font("SpaceMono-700.woff"),
  ]);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "54px 68px",
        background: "#120b22",
        backgroundImage:
          "linear-gradient(to right, rgba(150,110,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(150,110,255,0.14) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        color: "#efe6ff",
        fontFamily: "Mono",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 32 }}>
        <div style={{ display: "flex", fontFamily: "Marker", transform: "rotate(-2deg)" }}>{hero.note}</div>
        <div style={{ display: "flex", fontSize: 28 }}>{profile.domain.replace("https://", "")}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex" }}>
          {hero.tiles.map((letter, i) => {
            const t = TILES[i % TILES.length];
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: t.w,
                  height: 212,
                  marginRight: 6,
                  background: t.bg,
                  color: t.fg,
                  border: `6px solid ${BLACK}`,
                  boxShadow: "0 0 0 4px #efe6ff",
                  fontFamily: t.font,
                  fontSize: 170,
                  lineHeight: 1,
                  transform: `rotate(${t.tilt}deg)`,
                }}
              >
                {letter}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", marginTop: 18, fontFamily: "Anton", fontSize: 68, color: "#ff4fa3" }}>
          {hero.surname.toUpperCase()}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26 }}>
        <div style={{ display: "flex", maxWidth: 480 }}>{profile.role}</div>
        <div
          style={{
            display: "flex",
            padding: "12px 20px",
            border: `5px solid ${BLACK}`,
            background: "#ffc247",
            boxShadow: "8px 8px 0 #4a22c9",
            color: BLACK,
            fontSize: 24,
            transform: "rotate(-2deg)",
          }}
        >
          {hero.badge}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Anton", data: anton, weight: 400 },
        { name: "Marker", data: marker, weight: 400 },
        { name: "Mono", data: mono, weight: 400 },
      ],
    },
  );
}
