// The World Today — Friday 4 December 2026 in one image.
// Entry for make.fun bounty news-image-20261204.
//
// What this program does: it ships the finished broadsheet (entry.png,
// drawn in the build session by draw_page.py from the verified dossier in
// STORIES.md) to /output/entry.png, then checks the file the same way the
// gate will: PNG signature, IHDR size, 1 MiB cap, and the CRC of every
// chunk. No network, no clock, no randomness — two runs write identical
// bytes.
//
// Layout of the page (1024x1024, ~160 KB):
//   masthead + hero: blast at Russia's Sarov nuclear-weapons centre
//     (5 killed, no leak, radiation normal — first reported 4 Dec)
//   six lead cards: Hormuz tankers [CLAIM], Nvidia 10-Q miss, US jobs
//     -6,000, Papua toll 62, Trump defends Huang / TSMC $265bn,
//     Bitcoin below $50,000
//   "Around the World": 24 further dated stories across 6 regions
//   markets strip: Friday closes (S&P, Nasdaq, Dow, VIX, gold, WTI,
//     10-yr yield, Bitcoin) · sport · culture · sources footer
// 44 items in total; every single-party claim is labelled CLAIM.

import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(HERE, "entry.png");
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const TARGET = join(OUT_DIR, "entry.png");

const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

// --- CRC-32 (IEEE 802.3, polynomial 0xEDB88320), built once at startup.
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE.push(c >>> 0);
}
function crc32(buf: Buffer, start: number, end: number): number {
  let c = 0xffffffff;
  for (let i = start; i < end; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// --- Read one big-endian uint32.
function u32(buf: Buffer, off: number): number {
  return buf.readUInt32BE(off);
}

// --- Walk every PNG chunk and verify its stored CRC.
function checkChunks(png: Buffer): { width: number; height: number } {
  const MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (png.length < 8 || !png.subarray(0, 8).equals(MAGIC)) {
    throw new Error("entry.png is not a PNG (bad signature)");
  }
  let off = 8;
  let width = 0;
  let height = 0;
  let seenIhdr = false;
  let seenIend = false;
  let chunks = 0;
  while (off + 12 <= png.length) {
    const len = u32(png, off);
    const type = png.subarray(off + 4, off + 8).toString("ascii");
    const dataEnd = off + 8 + len;
    if (dataEnd + 4 > png.length) throw new Error(`chunk ${type} overruns the file`);
    const stored = u32(png, dataEnd);
    const actual = crc32(png, off + 4, dataEnd);
    if (stored !== actual) {
      throw new Error(`chunk ${type} has a bad CRC (stored ${stored}, computed ${actual})`);
    }
    if (type === "IHDR") {
      width = u32(png, off + 8);
      height = u32(png, off + 12);
      seenIhdr = true;
    }
    if (type === "IEND") seenIend = true;
    chunks++;
    off = dataEnd + 4;
    if (type === "IEND") break;
  }
  if (!seenIhdr) throw new Error("PNG has no IHDR chunk");
  if (!seenIend) throw new Error("PNG has no IEND chunk");
  if (off !== png.length) throw new Error("trailing bytes after IEND");
  if (chunks < 3) throw new Error("PNG has too few chunks to be a whole image");
  return { width, height };
}

// --- Empty /output of stale entry files without deleting the directory
// itself (the harness owns /output; deleting it fails the run).
function emptyOutputDir(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  for (const name of ["entry.png", "entry.jpg", "entry.jpeg"]) {
    const p = join(OUT_DIR, name);
    if (existsSync(p)) rmSync(p, { force: true });
  }
}

function main(): void {
  if (!existsSync(SOURCE)) throw new Error(`missing ${SOURCE}`);
  const png = readFileSync(SOURCE);
  if (png.length > MAX_BYTES) {
    throw new Error(`entry.png is ${png.length} bytes, over the ${MAX_BYTES} cap`);
  }
  const { width, height } = checkChunks(png);
  if (width > MAX_SIDE || height > MAX_SIDE) {
    throw new Error(`entry.png is ${width}x${height}, over the ${MAX_SIDE}x${MAX_SIDE} cap`);
  }
  emptyOutputDir();
  copyFileSync(SOURCE, TARGET);
  // Re-read what we wrote and confirm it is byte-identical to the source.
  const written = readFileSync(TARGET);
  if (!written.equals(png)) throw new Error("wrote /output/entry.png but it differs from entry.png");
  console.log(`ok: ${width}x${height} PNG, ${png.length} bytes -> ${TARGET}`);
}

main();
