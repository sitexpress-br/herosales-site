// CJS version — works around ESM resolution issue on Node 24
// Removes the background of hero-clinic-source.png and saves a transparent PNG.
// Run with: node scripts/remove-hero-bg.cjs

const { readFile, writeFile } = require("node:fs/promises");
const { statSync } = require("node:fs");
const { resolve } = require("node:path");
const sharp = require("sharp");

const ASSETS = resolve(__dirname, "..", "src", "assets");
const inputPath = resolve(ASSETS, "hero-clinic-source.png");
const outputPath = resolve(ASSETS, "hero-clinic-transparent.png");
const outputWebpPath = resolve(ASSETS, "hero-clinic-transparent.webp");

const kb = (n) => (n / 1024).toFixed(1) + " KB";

(async () => {
  const inputSize = statSync(inputPath).size;
  console.log("Source size:", kb(inputSize));

  console.log("\nLoading @imgly/background-removal-node...");
  const { removeBackground } = await import("@imgly/background-removal-node");

  console.log("Running AI background removal (downloads model on first run)...");
  const buf = await readFile(inputPath);
  // Wrap Buffer in a Blob so imageDecode picks the right codec
  const inputBlob = new Blob([buf], { type: "image/png" });
  const blob = await removeBackground(inputBlob, {
    model: "medium",
    output: { format: "image/png", quality: 1 },
  });
  const outBuf = Buffer.from(await blob.arrayBuffer());
  await writeFile(outputPath, outBuf);

  console.log("\nEncoding optimized WebP variant...");
  await sharp(outBuf).webp({ quality: 82, effort: 6 }).toFile(outputWebpPath);

  const newPng = statSync(outputPath).size;
  const newWebp = statSync(outputWebpPath).size;

  console.log("\n=== Result ===");
  console.log(`Source PNG:           ${kb(inputSize)}`);
  console.log(`Transparent PNG:      ${kb(newPng)}`);
  console.log(`Transparent WebP:     ${kb(newWebp)}  (recommended for web)`);
})().catch((err) => {
  console.error("Error:", err.message);
  console.error(err.stack);
  process.exit(1);
});
