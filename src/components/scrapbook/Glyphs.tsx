/** Shapes that hug the page edges behind the content. Decorative; ScrapbookMotion moves them. */
const SHAPES = {
  star: "M12 1l2.6 7.4L22 6l-4 6 4 6-7.4-2.4L12 23l-2.6-7.4L2 18l4-6-4-6 7.4 2.4z",
  cross: "M8.5 2h7v6.5H22v7h-6.5V22h-7v-6.5H2v-7h6.5z",
  dot: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  tri: "M12 3l10 18H2z",
  gem: "M12 1l9 11-9 11-9-11z",
};

// [shape, side, inset % of the window width, top % of the window height, size px, tone, depth]
const ITEMS: [keyof typeof SHAPES, "left" | "right", number, number, number, string, number][] = [
  ["star", "left", 1.2, 14, 30, "a2", 0.22],
  ["dot", "left", 4.2, 31, 13, "a4", 0.4],
  ["cross", "left", 0.8, 48, 26, "a1", 0.14],
  ["tri", "left", 3.4, 63, 20, "a3", 0.3],
  ["gem", "left", 1.6, 79, 18, "a4", 0.18],
  ["star", "left", 4.6, 92, 16, "a1", 0.46],
  ["dot", "left", 0.6, 104, 20, "a2", 0.26],
  ["cross", "right", 1.4, 18, 24, "a2", 0.3],
  ["gem", "right", 4.4, 35, 16, "a1", 0.16],
  ["tri", "right", 0.8, 50, 26, "a4", 0.24],
  ["dot", "right", 3.6, 60, 15, "a2", 0.44],
  ["star", "right", 1.2, 74, 32, "a3", 0.12],
  ["cross", "right", 4.2, 88, 15, "a4", 0.36],
  ["gem", "right", 0.9, 102, 22, "a1", 0.2],
];

export function Glyphs() {
  return (
    <div className="glyphs" aria-hidden="true">
      {ITEMS.map(([shape, side, inset, top, size, tone, depth], i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={size}
          height={size}
          data-depth={depth}
          data-top={top}
          style={{ [side]: `${inset}%`, top: 0, transform: `translateY(${top}vh)`, fill: `var(--${tone})` }}
        >
          <path d={SHAPES[shape]} />
        </svg>
      ))}
    </div>
  );
}
