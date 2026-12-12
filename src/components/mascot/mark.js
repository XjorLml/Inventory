// Bitbit's flat mark: the only Bitbit drawn in code. Used for the header,
// favicons and app icons. Kept as plain data so the React component and
// scripts/build-brand-assets.mjs draw exactly the same shapes.
//
// Attribute names are React-style (camelCase); the script converts them.

export const MARK_VIEWBOX = "4 1 56 56";

export const MARK_COLORS = {
  body: "#e2603b",
  ink: "#3a1d12",
  eye: "#fffaf2",
  cheek: "#f59b80",
  drop: "#5fb4e6",
  shine: "#e6f5fd",
};

const C = MARK_COLORS;
const ANTENNA = {
  fill: "none",
  stroke: C.body,
  strokeWidth: 4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const MARK_SHAPES = [
  // Antennae, bent like the sticker art
  { tag: "path", attrs: { d: "M26 22 L21.5 10.5 L13.5 13", ...ANTENNA } },
  { tag: "path", attrs: { d: "M38 22 L42.5 10.5 L50.5 13", ...ANTENNA } },
  // Raindrop
  {
    tag: "path",
    attrs: { d: "M32 2.5 C32 2.5 27.6 8.6 27.6 11.4 a4.4 4.4 0 0 0 8.8 0 C36.4 8.6 32 2.5 32 2.5 Z", fill: C.drop },
  },
  { tag: "ellipse", attrs: { cx: 30.6, cy: 11.6, rx: 1.1, ry: 1.6, fill: C.shine } },
  // Head
  { tag: "circle", attrs: { cx: 32, cy: 37, r: 19.5, fill: C.body } },
  // Cheeks
  { tag: "ellipse", attrs: { cx: 19.5, cy: 44, rx: 3.4, ry: 2.2, fill: C.cheek } },
  { tag: "ellipse", attrs: { cx: 44.5, cy: 44, rx: 3.4, ry: 2.2, fill: C.cheek } },
  // Eyes
  { tag: "ellipse", attrs: { cx: 24.8, cy: 35, rx: 5.8, ry: 6.4, fill: C.eye } },
  { tag: "ellipse", attrs: { cx: 39.2, cy: 35, rx: 5.8, ry: 6.4, fill: C.eye } },
  { tag: "circle", attrs: { cx: 25.8, cy: 36, r: 3.5, fill: C.ink } },
  { tag: "circle", attrs: { cx: 38.2, cy: 36, r: 3.5, fill: C.ink } },
  { tag: "circle", attrs: { cx: 27, cy: 34.6, r: 1.2, fill: C.eye } },
  { tag: "circle", attrs: { cx: 39.4, cy: 34.6, r: 1.2, fill: C.eye } },
  // Smile
  {
    tag: "path",
    attrs: { d: "M27.5 45.5 Q32 49.5 36.5 45.5", fill: "none", stroke: C.ink, strokeWidth: 2.4, strokeLinecap: "round" },
  },
];

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** The mark's shapes as SVG markup (no <svg> wrapper). */
export function markShapesMarkup() {
  return MARK_SHAPES.map(({ tag, attrs }) => {
    const attributes = Object.entries(attrs)
      .map(([key, value]) => `${kebab(key)}="${value}"`)
      .join(" ");
    return `<${tag} ${attributes}/>`;
  }).join("");
}
