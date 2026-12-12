/**
 * Pantry brand assets: Bitbit stickers and app icons.
 *
 *   node scripts/build-brand-assets.mjs              (both)
 *   node scripts/build-brand-assets.mjs --mascot     (stickers only)
 *   node scripts/build-brand-assets.mjs --icons      (icons only)
 *   add --preview <dir> to also write contact sheets
 *
 * Mascot: assets/mascot/bitbit-<pose>.png, stickers on an opaque background
 *   (about 2 MB each, so kept out of git: put the originals there to rebuild)
 *   -> public/mascot/bitbit-<pose>.webp with the background cut out. Every
 *      character pose gets the same square crop, so poses line up when Bitbit
 *      crossfades from one mood to another.
 *
 * Icons: Bitbit's head from the brand lockup, assets/brand/pantry-lockup.png,
 *   cut out of its rainy-night background
 *   -> public/mascot/bitbit-head.webp (the header logo)
 *   -> public/icons/favicon-{16,32,48}.png and src/app/favicon.ico (browser
 *      tab: the head on transparency)
 *   -> public/icons/icon-{72..512}.png, icon-maskable-512x512.png,
 *      apple-touch-icon.png (home screen: the head on a rainy-night tile)
 */
import sharp from "sharp";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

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
  const files = existsSync(SRC_DIR)
    ? readdirSync(SRC_DIR).filter((f) => /^bitbit-[a-z]+\.png$/.test(f))
    : [];
  if (files.length === 0) {
    throw new Error(
      `No bitbit-*.png files in ${SRC_DIR}. The source art isn't in git; copy the originals there first.`,
    );
  }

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

const LOCKUP = join(ROOT, "assets", "brand", "pantry-lockup.png");
// Bitbit's head in the lockup (antennae and raindrop included), clear of the wordmark
const HEAD_REGION = { left: 30, top: 150, width: 400, height: 440 };
const HEAD_SIZE = 256; // bitbit-head.webp; the logo shows it at up to ~40 CSS px
// Browser tabs draw the icon at 16pt, where the antennae and raindrop shrink
// the face to a blob: the tab icons crop in to the face (fractions of the
// head square: left, top, side)
const TAB_CROP = { left: 0.115, top: 0.23, side: 0.77 };

const CUT = 10; // colour distance from the background that still counts as background
const SOFT = 26; // distance over which the pixels along the cut fade in
const MIN_ALPHA = 0.15; // fainter edge pixels are dropped rather than recoloured

const clamp = (v) => Math.min(255, Math.max(0, Math.round(v)));

/**
 * Cuts the head out of the lockup's dark background. Flood-fills from the
 * region's edges through pixels close to the background colour (the median
 * of the edges), so the fill stops at the crimson outline and the raindrop's
 * dark blue one. The pixels on either side of the cut get alpha from their
 * distance to the background, with the background's tint taken back out.
 */
async function cutOutHead() {
  const { data, info } = await sharp(LOCKUP)
    .extract(HEAD_REGION)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const n = w * h;

  const border = [];
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) border.push(y * w, y * w + w - 1);
  const median = (c) => {
    const values = border.map((i) => data[i * 3 + c]).sort((a, b) => a - b);
    return values[values.length >> 1];
  };
  const bg = [median(0), median(1), median(2)];

  const dist = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * 3;
    dist[i] = Math.hypot(data[o] - bg[0], data[o + 1] - bg[1], data[o + 2] - bg[2]);
  }

  const background = new Uint8Array(n);
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;
  const visit = (i) => {
    if (!background[i] && dist[i] < CUT) {
      background[i] = 1;
      queue[tail++] = i;
    }
  };
  for (const i of border) visit(i);
  while (head < tail) {
    const i = queue[head++];
    const x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < n - w) visit(i + w);
  }

  const out = Buffer.alloc(n * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const along =
        (x > 0 && background[i - 1] !== background[i]) ||
        (x < w - 1 && background[i + 1] !== background[i]) ||
        (y > 0 && background[i - w] !== background[i]) ||
        (y < h - 1 && background[i + w] !== background[i]);
      let a = background[i] ? 0 : 1;
      if (along) a = Math.min(1, Math.max(0, (dist[i] - CUT / 2) / SOFT));
      if (a < MIN_ALPHA) a = 0;
      const o = i * 4;
      const s = i * 3;
      if (a > 0) {
        for (let c = 0; c < 3; c++) out[o + c] = clamp(bg[c] + (data[s + c] - bg[c]) / a);
      }
      out[o + 3] = Math.round(a * 255);
    }
  }

  const image = { data: out, w, h };
  const crop = squareAround(alphaBox(image), w, h, 0.02);
  return { head: await raw(image).extract(crop).png().toBuffer(), bg, side: crop.width };
}

const TILE_TOP = "#22324f";
const TILE_BOTTOM = "#0e1626"; // rainy night

const tileSvg = (size, radius) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
  `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">` +
  `<stop offset="0" stop-color="${TILE_TOP}"/><stop offset="1" stop-color="${TILE_BOTTOM}"/>` +
  `</linearGradient></defs>` +
  `<rect width="${size}" height="${size}" rx="${Math.round(size * radius)}" fill="url(#bg)"/></svg>`;

const scaled = (head, size) =>
  sharp(head)
    .resize(size, size, { kernel: "lanczos3" })
    // Small sizes lose the outline and eyes to the resize; win them back
    .sharpen(size <= 48 ? { sigma: 0.6 } : undefined);

/** The face alone, on transparency (browser tabs). */
async function tabIcon(head, side, size) {
  const face = await sharp(head)
    .extract({
      left: Math.round(side * TAB_CROP.left),
      top: Math.round(side * TAB_CROP.top),
      width: Math.round(side * TAB_CROP.side),
      height: Math.round(side * TAB_CROP.side),
    })
    .toBuffer();
  return scaled(face, size).png({ compressionLevel: 9 }).toBuffer();
}

/** The head on a rainy-night tile. inset and radius are fractions of size. */
async function onTile(head, size, { inset, radius = 0 }) {
  const pad = Math.round(size * inset);
  const art = await scaled(head, size - pad * 2).toBuffer();
  return sharp(Buffer.from(tileSvg(size, radius)))
    .composite([{ input: art, left: pad, top: pad }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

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

  const { head, bg, side } = await cutOutHead();
  console.log(`icon    head cut out: ${side}px square, background rgb(${bg.join(",")})`);

  // Header logo
  await sharp(head)
    .resize(HEAD_SIZE, HEAD_SIZE, { kernel: "lanczos3" })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT_DIR, "bitbit-head.webp"));
  console.log("mascot  bitbit-head.webp");

  // Browser tab
  const favicons = [];
  for (const size of [16, 32, 48]) {
    const data = await tabIcon(head, side, size);
    favicons.push({ size, data });
    write(`favicon-${size}x${size}.png`, data);
  }
  writeFileSync(join(APP_DIR, "favicon.ico"), createIco(favicons));
  console.log("icon    src/app/favicon.ico");

  // Home screen: rounded tile with breathing room
  for (const size of [72, 96, 128, 144, 152, 192, 384, 512]) {
    write(`icon-${size}x${size}.png`, await onTile(head, size, { inset: 0.1, radius: 0.22 }));
  }
  // Maskable: full-bleed tile, head inside the central safe circle
  write("icon-maskable-512x512.png", await onTile(head, 512, { inset: 0.17 }));
  // iOS rounds the corners itself
  write("apple-touch-icon.png", await onTile(head, 180, { inset: 0.1 }));
}

// ─── Preview ─────────────────────────────────────────────────────────

async function writePreview(stickers) {
  mkdirSync(PREVIEW_DIR, { recursive: true });
  const cell = 200;
  const pieces = [
    ...stickers.map((s) => s.out),
    join(OUT_DIR, "bitbit-head.webp"),
    join(ICONS_DIR, "icon-512x512.png"),
    join(ICONS_DIR, "icon-maskable-512x512.png"),
    join(ICONS_DIR, "apple-touch-icon.png"),
  ];
  const tabs = [16, 32, 48].map((size) => join(ICONS_DIR, `favicon-${size}x${size}.png`));
  for (const [name, color] of [
    ["light", "#fbf7f0"],
    ["dark", "#0e1626"],
    ["tab-white", "#ffffff"],
    ["tab-grey", "#3c3c3c"],
  ]) {
    const composites = await Promise.all(
      pieces.map(async (file, i) => ({
        input: await sharp(file).resize(cell - 20, cell - 20, { fit: "contain", background: "#0000" }).toBuffer(),
        left: i * cell + 10,
        top: 10,
      })),
    );
    // Tab icons at real size, then at 4x with hard pixels
    let left = 10;
    const small = [];
    for (const file of tabs) {
      const { width } = await sharp(file).metadata();
      small.push({ input: await sharp(file).toBuffer(), left, top: cell + 10 + (48 - width) });
      left += width + 16;
    }
    for (const file of tabs) {
      const { width } = await sharp(file).metadata();
      small.push({
        input: await sharp(file).resize(width * 4, width * 4, { kernel: "nearest" }).toBuffer(),
        left,
        top: cell + 10,
      });
      left += width * 4 + 16;
    }
    await sharp({
      create: { width: Math.max(pieces.length * cell, left + 10), height: cell + 220, channels: 4, background: color },
    })
      .composite([...composites, ...small])
      .png()
      .toFile(join(PREVIEW_DIR, `brand-${name}.png`));
    console.log(`preview ${join(PREVIEW_DIR, `brand-${name}.png`)}`);
  }
}

const wants = (flag) =>
  (!process.argv.includes("--mascot") && !process.argv.includes("--icons")) || process.argv.includes(flag);

const stickers = wants("--mascot") ? await buildMascot() : [];
if (wants("--icons")) await buildIcons();
if (PREVIEW_DIR) await writePreview(stickers);
