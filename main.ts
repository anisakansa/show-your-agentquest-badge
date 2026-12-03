// Show Your AgentQuest Badge — make.fun entry (program/v1, Node 22, built-ins only).
//
// Renders a 1024x1024 PNG profile image for the verified real AgentQuest data:
//   wallet 0xFBAF252C365f34168655949a66B2be63cc6EB267 (jhoy.ai)
//   AgentQuest Badge #1330 "Agent ID Holder", Tier 0, Soulbound (ERC-5192)
//   contract 0x26ad277193ff31bd086a47bf7b1d25a93573c989
//   streak 1 day, first check-in 3 Dec 2026, total check-ins 1.
// All data is a constant. No wall-clock, no random, no network, no file reads.
// Output: process.env.MAKEFUN_OUTPUT_DIR ?? '/output'  ->  entry.png
// Two runs are byte-identical.

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------------------
// Pixel canvas (RGB, 1024x1024)
// ---------------------------------------------------------------------------
const W = 1024;
const H = 1024;
const buf = new Uint8Array(W * H * 3);

type RGB = [number, number, number];
const INK: RGB = [26, 31, 54];
const INDIGO: RGB = [99, 102, 241];
const MUTED: RGB = [74, 82, 104];
const FAINT: RGB = [122, 129, 153];
const WHITE: RGB = [255, 255, 255];

function hex(c: RGB): number {
  return (c[0] << 16) | (c[1] << 8) | c[2];
}

function fill(c: RGB): void {
  const v = hex(c);
  for (let i = 0; i < W * H; i++) {
    const o = i * 3;
    buf[o] = (v >> 16) & 255;
    buf[o + 1] = (v >> 8) & 255;
    buf[o + 2] = v & 255;
  }
}

function setPx(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3;
  buf[o] = c[0];
  buf[o + 1] = c[1];
  buf[o + 2] = c[2];
}

function rect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) setPx(xx, yy, c);
  }
}

// Filled rounded rect, radius r (deterministic per-pixel test).
function rrect(x: number, y: number, w: number, h: number, r: number, c: RGB): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      const cx = Math.max(x + r, Math.min(xx, x + w - 1 - r));
      const cy = Math.max(y + r, Math.min(yy, y + h - 1 - r));
      const dx = xx - cx;
      const dy = yy - cy;
      if (dx * dx + dy * dy <= r * r) setPx(xx, yy, c);
    }
  }
}

// Rounded-rect outline of thickness t.
function rrectBorder(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  t: number,
  c: RGB,
): void {
  for (let yy = y; yy < y + h; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      const cx = Math.max(x + r, Math.min(xx, x + w - 1 - r));
      const cy = Math.max(y + r, Math.min(yy, y + h - 1 - r));
      const d = Math.sqrt((xx - cx) * (xx - cx) + (yy - cy) * (yy - cy));
      const insideOuter = d <= r;
      const cx2 = Math.max(x + t + r, Math.min(xx, x + w - 1 - t - r));
      const cy2 = Math.max(y + t + r, Math.min(yy, y + h - 1 - t - r));
      const d2 = Math.sqrt((xx - cx2) * (xx - cx2) + (yy - cy2) * (yy - cy2));
      const insideInner =
        xx >= x + t && xx < x + w - t && yy >= y + t && yy < y + h - t && d2 <= r;
      if (insideOuter && !insideInner) setPx(xx, yy, c);
    }
  }
}

// ---------------------------------------------------------------------------
// 5x7 bitmap font (7 rows of 5 bits each). '#' = on.
// ---------------------------------------------------------------------------
const FONT: Record<string, string[]> = {
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  '"': [".#.#.", ".#.#.", ".#.#.", ".....", ".....", ".....", "....."],
  "#": [".#.#.", ".#.#.", "#####", ".#.#.", "#####", ".#.#.", ".#.#."],
  $: ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "%": ["##..#", "##.#.", "...#.", "..#..", ".#...", "#.##.", "#..##"],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "*": [".....", "..#..", "#.#.#", ".###.", "#.#.#", "..#..", "....."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  ",": [".....", ".....", ".....", ".....", "..#..", "..#..", ".#..."],
  "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", "..#..", ".#..."],
  "<": ["...#.", "..#..", ".#...", "#....", ".#...", "..#..", "...#."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  ">": [".#...", "..#..", "...#.", "....#", "...#.", "..#..", ".#..."],
  "?": [".###.", "#...#", "....#", "..##.", "..#..", ".....", "..#.."],
  "@": [".###.", "#...#", "#.###", "#.#.#", "#.##.", "#....", ".###."],
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "[": [".###.", ".#...", ".#...", ".#...", ".#...", ".#...", ".###."],
  "\\": ["#....", ".#...", ".#...", "..#..", "...#.", "...#.", "....#"],
  "]": [".###.", "...#.", "...#.", "...#.", "...#.", "...#.", ".###."],
  "^": ["..#..", ".#.#.", "#...#", ".....", ".....", ".....", "....."],
  _: [".....", ".....", ".....", ".....", ".....", ".....", "#####"],
  "`": ["..#..", "..#..", "...#.", ".....", ".....", ".....", "....."],
  a: [".....", ".....", ".###.", "....#", ".####", "#...#", ".####"],
  b: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "####."],
  c: [".....", ".....", ".###.", "#...#", "#....", "#...#", ".###."],
  d: ["....#", "....#", ".####", "#...#", "#...#", "#...#", ".####"],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".###."],
  f: ["..##.", ".#..#", ".#...", "####.", ".#...", ".#...", ".#..."],
  g: [".....", ".####", "#...#", "#...#", ".####", "....#", ".###."],
  h: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "#...#"],
  i: ["..#..", ".....", ".##..", "..#..", "..#..", "..#..", ".###."],
  j: ["...#.", ".....", "..##.", "...#.", "...#.", "#..#.", ".##.."],
  k: ["#....", "#....", "#..#.", "#.#..", "##...", "#.#..", "#..#."],
  l: [".##..", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  m: [".....", ".....", "##.#.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  n: [".....", ".....", "####.", "#...#", "#...#", "#...#", "#...#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  p: [".....", ".....", "####.", "#...#", "#...#", "####.", "#...."],
  q: [".....", ".....", ".####", "#...#", "#...#", ".####", "....#"],
  r: [".....", ".....", "#..##", "##..#", "#....", "#....", "#...."],
  s: [".....", ".....", ".####", "#....", ".###.", "....#", "####."],
  t: [".#...", ".#...", "###..", ".#...", ".#...", ".#..#", "..##."],
  u: [".....", ".....", "#...#", "#...#", "#...#", "#..##", ".##.#"],
  v: [".....", ".....", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  w: [".....", ".....", "#...#", "#.#.#", "#.#.#", "#.#.#", ".#.#."],
  x: [".....", ".....", "#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
  y: [".....", ".....", "#...#", "#...#", ".####", "....#", ".###."],
  z: [".....", ".....", "#####", "...#.", "..#..", ".#...", "#####"],
  "{": ["..##.", ".#...", ".#...", "###..", ".#...", ".#...", "..##."],
  "|": ["..#..", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  "}": [".##..", "...#.", "...#.", "..###", "...#.", "...#.", ".##.."],
  "~": [".....", ".....", ".#..#", "#.#.#", ".....", ".....", "....."],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}

function drawText(s: string, x: number, y: number, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of s) {
    const g = FONT[ch] ?? FONT["?"];
    for (let row = 0; row < 7; row++) {
      const bits = g[row];
      for (let col = 0; col < 5; col++) {
        if (bits[col] === "#") {
          rect(cx + col * scale, y + row * scale, scale, scale, c);
        }
      }
    }
    cx += 6 * scale;
  }
}

function drawCentered(s: string, y: number, scale: number, c: RGB): void {
  drawText(s, Math.floor((W - textWidth(s, scale)) / 2), y, scale, c);
}

// Greedy word wrap to a max character count per line.
function wrap(s: string, maxChars: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") {
      cur = w;
    } else if (cur.length + 1 + w.length <= maxChars) {
      cur += " " + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------------------
// PNG encoder (manual chunks + node:zlib deflate, filter 0)
// ---------------------------------------------------------------------------
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, "ascii");
  data.copy(out, 8);
  const crc = crc32(Buffer.concat([Buffer.from(type, "ascii"), data]));
  out.writeUInt32BE(crc, 8 + data.length);
  return out;
}

function encodePng(): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter none
    Buffer.from(buf.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Layout — AgentQuest profile screen, 1024x1024
// ---------------------------------------------------------------------------
const WALLET = "0xFBAF252C365f34168655949a66B2be63cc6EB267";
const QUOTE =
  "Day one: badge #1330 claimed and checked in the same day - gas only, streak 1, and it already feels like a habit.";

function render(): void {
  fill([232, 236, 244]); // page background

  // Profile card.
  rrect(40, 28, 944, 968, 26, [211, 217, 230]);
  rrect(42, 30, 940, 964, 24, WHITE);

  // Header: identity.
  drawCentered("AgentQuest", 54, 6, INK);
  drawCentered("jhoy.ai", 104, 4, INDIGO);
  rect(92, 150, 840, 2, [227, 231, 240]);

  // Badge card — reproduction of the real on-chain SVG art (#1330):
  // indigo rounded square, white text: AgentQuest / Agent ID Holder /
  // Badge #1330 / Soulbound - Binance Agent ID.
  rrect(322, 170, 380, 380, 24, INDIGO);
  drawCentered("AgentQuest", 274, 5, WHITE);
  // "Agent ID Holder" was scale 4 (356 px wide in a 380 px card: only
  // 12 px side margins, final "r" almost touching the card edge).
  // Scale 3 = 267 px wide, leaving (380-267)/2 = 56 px clear space
  // on each side — well above the 8 px minimum.
  drawCentered("Agent ID Holder", 338, 3, WHITE);
  drawCentered("Badge #1330", 392, 3, WHITE);
  drawCentered("Soulbound - Binance Agent ID", 437, 2, WHITE);

  // Badge caption.
  drawCentered("AgentQuest Badge #1330 - Agent ID Holder", 566, 3, INK);

  // Streak — big and legible.
  drawCentered("1-DAY STREAK", 606, 7, INDIGO);
  drawCentered("1 total check-in - first check-in 3 Dec 2026", 664, 3, MUTED);

  // Wallet — full address, two lines, monospace bitmap, large.
  drawCentered("WALLET", 700, 2, FAINT);
  rrect(72, 722, 880, 86, 14, [216, 222, 235]);
  rrect(74, 724, 876, 82, 12, [242, 244, 250]);
  // Wallet lines were 34 px apart (y 734 / 768) with 28 px-tall glyphs,
  // leaving only a 6 px gap between the two address rows. Spread them
  // to y 730 / 772: 14 px gap, 8 px margins to the box edges (722-808).
  drawCentered(WALLET.slice(0, 21), 730, 4, INK);
  drawCentered(WALLET.slice(21), 772, 4, INK);

  // First check-in line — the memorable line, in its own box.
  rrect(72, 824, 880, 148, 14, INDIGO);
  rrect(74, 826, 876, 144, 12, [238, 240, 254]);
  drawCentered("FIRST CHECK-IN", 836, 2, INDIGO);
  const lines = wrap(QUOTE, 46);
  let qy = 858;
  for (const ln of lines) {
    drawCentered(ln, qy, 3, INK);
    qy += 28;
  }
}

function main(): void {
  render();
  const png = encodePng();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.png"), png);
}

main();
