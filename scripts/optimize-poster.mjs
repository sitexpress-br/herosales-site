// One-shot script: converts the hero poster PNG -> optimized WebP.
// Run with: node scripts/optimize-poster.mjs
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { statSync } from "node:fs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "src", "assets");

const inputPath = resolve(ASSETS, "hero-clinic-poster.png");
const outputPath = resolve(ASSETS, "hero-clinic-poster.webp");

const inputSize = statSync(inputPath).size;

await sharp(inputPath)
  .webp({ quality: 75, effort: 6 })
  .toFile(outputPath);

const outputSize = statSync(outputPath).size;
const kb = (n) => (n / 1024).toFixed(1) + " KB";
const pct = ((1 - outputSize / inputSize) * 100).toFixed(1);

console.log(`Poster: ${kb(inputSize)} → ${kb(outputSize)}  (-${pct}%)`);
