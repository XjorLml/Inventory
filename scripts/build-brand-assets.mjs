/**
 * Pantry brand assets: Bitbit stickers and app icons.
 *
 *   node scripts/build-brand-assets.mjs
 *   node scripts/build-brand-assets.mjs --preview <dir>   (also writes contact sheets)
 *
 * Mascot: assets/mascot/bitbit-<pose>.png, stickers on an opaque background
 *   -> public/mascot/bitbit-<pose>.webp with the background cut out. Every
 *      character pose gets the same square crop, so poses line up when Bitbit
 *      crossfades from one mood to another.
 *
 * Icons: drawn from src/components/mascot/mark.js
 *   -> public/icons/favicon.svg, icon.svg, favicon-{16,32,48}.png,
 *      icon-{72..512}.png, icon-maskable-512x512.png, apple-touch-icon.png
 *   -> src/app/favicon.ico
 */
import sharp from "sharp";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { MARK_VIEWBOX, markShapesMarkup } from "../src/components/mascot/mark.js";

const ROOT = join(import.meta.dirname, "..");
const SRC_DIR = join(ROOT, "assets", "mascot");
const OUT_DIR = join(ROOT, "public", "mascot");
const ICONS_DIR = join(ROOT, "public", "icons");
const APP_DIR = join(ROOT, "src", "app");

const STICKER_SIZE = 640; // px; displayed at up to ~280 CSS px, so 2x is covered
const LOOSE_SIZE = 256; // non-character pieces (the raindrop)
const LOOSE = new Set(["drop"]);

const previewIndex = process.argv.indexOf("--preview");
const PREVIEW_DIR = previewIndex > -1 ? process.argv[previewIndex + 1] : null;

// ─── Background removal ──────────────────────────────────────────────

const WHITE = 222; // darkest channel at or above this counts as the sticker's white outline
const EDGE = 2; // px either side of the cut that get soft (anti-aliased) alpha

/**
 * Cuts the background out of a sticker: flood-fills from the image edges
 * through every pixel that isn't near-white, so the fill stops at the white
 * outline. Pixels within EDGE px of the cut get alpha from their brightness,
 * which turns the grey-to-white blend into a smooth white edge.
 */
async function cutOut(file) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const n = w * h;

  // Already transparent: nothing to cut
  for (let i = 0; i < n; i++) {
    if (data[i * 4 + 3] < 250) return { data, w, h };
  }

  const darkest = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    darkest[i] = Math.min(data[o], data[o + 1], data[o + 2]);
  }

  const background = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;
  const visit = (i) => {
    if (!background[i] && darkest[i] < WHITE) {
      background[i] = 1;
      queue[tail++] = i;
    }
  };
  for (let x = 0; x < w; x++) {
    visit(x);
    visit((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    visit(y * w);
    visit(y * w + w - 1);
  }
  while (head < tail) {
    const i = queue[head++];
    const x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < n - w) visit(i + w);
  }

  // Typical background brightness, sampled from a frame around the edges
  const samples = [];
  for (let y = 0; y < h; y += 5) {
    for (let x = 0; x < w; x += 5) {
      if (x < 48 || y < 48 || x >= w - 48 || y >= h - 48) samples.push(darkest[y * w + x]);
    }
  }
  samples.sort((a, b) => a - b);
  const bgLevel = samples[samples.length >> 1];

  const out = Buffer.from(data);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const o = i * 4;
      let nearCut = false;
      for (let dy = -EDGE; dy <= EDGE && !nearCut; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= h) continue;
        for (let dx = -EDGE; dx <= EDGE; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= w) continue;
          if (background[yy * w + xx] !== background[i]) {
            nearCut = true;
            break;
          }
        }
      }
      if (nearCut) {
        const a = (darkest[i] - bgLevel) / (250 - bgLevel);
        out[o] = out[o + 1] = out[o + 2] = 255;
        out[o + 3] = Math.round(Math.min(1, Math.max(0, a)) * 255);
      } else if (background[i]) {
        out[o + 3] = 0;
      }
    }
  }
  return { data: out, w, h, bgLevel };
}

function alphaBox({ data, w, h }) {
  let left = w;
  let top = h;
  let right = -1;
  let bottom = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 16) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  return { left, top, right, bottom };
}

/** A square around a box with a small margin, kept inside the image. */
function squareAround(box, w, h, margin = 0.03) {
  const bw = box.right - box.left + 1;
  const bh = box.bottom - box.top + 1;
  let side = Math.round(Math.max(bw, bh) * (1 + margin * 2));
  side = Math.min(side, w, h);
  const cx = (box.left + box.right) / 2;
  const cy = (box.top + box.bottom) / 2;
  const left = Math.round(Math.min(Math.max(cx - side / 2, 0), w - side));
  const top = Math.round(Math.min(Math.max(cy - side / 2, 0), h - side));
  return { left, top, width: side, height: side };
}

const raw = ({ data, w, h }) => sharp(data, { raw: { width: w, height: h, channels: 4 } });

async function buildMascot() {
  mkdirSync(OUT_DIR, { recursive: true });
  const files = readdirSync(SRC_DIR).filter((f) => /^bitbit-[a-z]+\.png$/.test(f));
  if (files.length === 0) throw new Error(`No bitbit-*.png files in ${SRC_DIR}`);

  const stickers = [];
  for (const file of files) {
    const pose = basename(file, ".png").replace("bitbit-", "");
    const image = await cutOut(join(SRC_DIR, file));
    stickers.push({ pose, image, box: alphaBox(image) });
  }

  // One crop for every character pose, so they all line up
  const characters = stickers.filter((s) => !LOOSE.has(s.pose));
  const union = characters.reduce(
    (u, { box }) => ({
      left: Math.min(u.left, box.left),
      top: Math.min(u.top, box.top),
      right: Math.max(u.right, box.right),
      bottom: Math.max(u.bottom, box.bottom),
    }),
    { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity },
  );

  const written = [];
  for (const { pose, image, box } of stickers) {
    const loose = LOOSE.has(pose);
    const crop = squareAround(loose ? box : union, image.w, image.h);
    const size = loose ? LOOSE_SIZE : STICKER_SIZE;
    const out = join(OUT_DIR, `bitbit-${pose}.webp`);
    await raw(image)
      .extract(crop)
      .resize(size, size, { kernel: "lanczos3" })
      .webp({ quality: 88, alphaQuality: 100, effort: 6 })
      .toFile(out);
    written.push({ pose, out });
    const note = image.bgLevel === undefined ? "already transparent" : `background cut out, level ${image.bgLevel}`;
    console.log(`mascot  bitbit-${pose}.webp  (${note})`);
  }
  return written;
}

// ─── Icons ───────────────────────────────────────────────────────────

const BG_TOP = "#22324f";
const BG_BOTTOM = "#0e1626"; // rainy-night background

/** The mark on an optional rainy-night tile. inset and radius are fractions of size. */
function markSvg({ size, tile = false, inset = 0, radius = 0 }) {
  const pad = Math.round(size * inset);
  const inner = size - pad * 2;
  const background = tile
    ? `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${BG_TOP}"/><stop offset="1" stop-color="${BG_BOTTOM}"/>` +
      `</linearGradient></defs>` +
      `<rect width="${size}" height="${size}" rx="${Math.round(size * radius)}" fill="url(#bg)"/>`
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    background +
    `<svg x="${pad}" y="${pad}" width="${inner}" height="${inner}" viewBox="${MARK_VIEWBOX}">` +
    markShapesMarkup() +
    `</svg></svg>`
  );
}

const png = (svg) => sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();

// "any" icons: rounded tile with breathing room
const tileIcon = (size) => markSvg({ size, tile: true, inset: 0.14, radius: 0.22 });

/** A .ico holding PNG images (ICONDIR header, one entry per image, then the PNGs). */
function createIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

async function buildIcons() {
  mkdirSync(ICONS_DIR, { recursive: true });
  const write = (name, data) => {
    writeFileSync(join(ICONS_DIR, name), data);
    console.log(`icon    ${name}`);
  };

  write("favicon.svg", markSvg({ size: 64 }));
  write("icon.svg", tileIcon(512));

  const favicons = [];
  for (const size of [16, 32, 48]) {
    const data = await png(markSvg({ size }));
    favicons.push({ size, data });
    write(`favicon-${size}x${size}.png`, data);
  }
  for (const size of [72, 96, 128, 144, 152, 192, 384, 512]) {
    write(`icon-${size}x${size}.png`, await png(tileIcon(size)));
  }
  // Maskable: full-bleed tile, mark inside the central safe zone
  write("icon-maskable-512x512.png", await png(markSvg({ size: 512, tile: true, inset: 0.2 })));
  // iOS rounds the corners itself
  write("apple-touch-icon.png", await png(markSvg({ size: 180, tile: true, inset: 0.15 })));

  writeFileSync(join(APP_DIR, "favicon.ico"), createIco(favicons));
  console.log("icon    src/app/favicon.ico");
}

// ─── Preview ─────────────────────────────────────────────────────────

async function writePreview(stickers) {
  mkdirSync(PREVIEW_DIR, { recursive: true });
  const cell = 200;
  const pieces = [
    ...stickers.map((s) => s.out),
    join(ICONS_DIR, "icon-512x512.png"),
    join(ICONS_DIR, "icon-maskable-512x512.png"),
  ];
  for (const [name, color] of [
    ["light", "#fbf7f0"],
    ["dark", "#0e1626"],
  ]) {
    const composites = await Promise.all(
      pieces.map(async (file, i) => ({
        input: await sharp(file).resize(cell - 20, cell - 20, { fit: "contain", background: "#0000" }).toBuffer(),
        left: i * cell + 10,
        top: 10,
      })),
    );
    // Small favicons at real size, bottom row
    const small = await Promise.all(
      [16, 32, 48].map(async (size, i) => ({
        input: await sharp(join(ICONS_DIR, `favicon-${size}x${size}.png`)).toBuffer(),
        left: 10 + i * 70,
        top: cell + 10,
      })),
    );
    await sharp({ create: { width: pieces.length * cell, height: cell + 70, channels: 4, background: color } })
      .composite([...composites, ...small])
      .png()
      .toFile(join(PREVIEW_DIR, `brand-${name}.png`));
    console.log(`preview ${join(PREVIEW_DIR, `brand-${name}.png`)}`);
  }
}

const stickers = await buildMascot();
await buildIcons();
if (PREVIEW_DIR) await writePreview(stickers);
