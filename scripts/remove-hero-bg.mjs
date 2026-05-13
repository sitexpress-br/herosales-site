// Removes the background of hero-clinic-source.png and saves a transparent PNG.
// Run with: node scripts/remove-hero-bg.mjs
import { removeBackground } from "@imgly/background-removal-node";
import { readFile, writeFile } from "node:fs/promises";
import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "src", "assets");

const inputPath = resolve(ASSETS, "hero-clinic-source.png");
const outputPath = resolve(ASSETS, "hero-clinic-transparent.png");
const outputWebpPath = resolve(ASSETS, "hero-clinic-transparent.webp");

const kb = (n) => (n / 1024).toFixed(1) + " KB";

console.log("Reading source image:", inputPath);
const buf = await readFile(inputPath);
const inputSize = statSync(inputPath).size;
console.log("Source size:", kb(inputSize));

console.log("\nRunning background removal (downloads model on first run)...");
const blob = await removeBackground(buf, {
  // Higher quality model for cleaner edges
  model: "medium",
  // Output as PNG to preserve alpha
  output: { format: "image/png", quality: 1 },
});

const outBuf = Buffer.from(await blob.arrayBuffer());
await writeFile(outputPath, outBuf);
console.log("\nTransparent PNG saved:", outputPath, "—", kb(outBuf.length));

// Also export a WebP variant (smaller, still keeps alpha)
console.log("\nEncoding optimized WebP variant...");
await sharp(outBuf).webp({ quality: 82, effort: 6 }).toFile(outputWebpPath);
const webpSize = statSync(outputWebpPath).size;
console.log("Transparent WebP saved:", outputWebpPath, "—", kb(webpSize));

console.log("\n=== Result ===");
console.log(`Source PNG:           ${kb(inputSize)}`);
console.log(`Transparent PNG:      ${kb(outBuf.length)}`);
console.log(`Transparent WebP:     ${kb(webpSize)}  (recommended for web)`);
