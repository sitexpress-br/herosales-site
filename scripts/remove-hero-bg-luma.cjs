// Luminance-based background removal using sharp.
// Our hero source has a dark navy background and bright elements (laptop, splashes, icons).
// Strategy: pixels with low luminance become transparent, smooth ramp avoids hard edges.
//
// Run with: node scripts/remove-hero-bg-luma.cjs

const sharp = require("sharp");
const { statSync } = require("node:fs");
const { resolve } = require("node:path");

const ASSETS = resolve(__dirname, "..", "src", "assets");
const inputPath = resolve(ASSETS, "hero-clinic-source.png");
const outputPath = resolve(ASSETS, "hero-clinic-transparent.png");
const outputWebpPath = resolve(ASSETS, "hero-clinic-transparent.webp");

const kb = (n) => (n / 1024).toFixed(1) + " KB";

// Threshold tuning — tweak if needed:
const ALPHA_LOW = 18;   // luma below this  → fully transparent (background)
const ALPHA_HIGH = 70;  // luma above this  → fully opaque       (foreground)

(async () => {
  const inputSize = statSync(inputPath).size;
  console.log("Source size:", kb(inputSize));

  // Get raw RGB pixels
  const img = sharp(inputPath);
  const meta = await img.metadata();
  console.log(`Dimensions: ${meta.width} × ${meta.height} (${meta.channels} channels)`);

  const { data, info } = await img
    .removeAlpha()                       // ensure 3 channels in
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const pixels = width * height;
  console.log(`Processing ${pixels.toLocaleString()} pixels...`);

  // Build alpha channel from per-pixel luminance
  const alpha = Buffer.alloc(pixels);
  const range = ALPHA_HIGH - ALPHA_LOW;
  for (let i = 0; i < pixels; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    // Rec. 601 luma
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;

    let a;
    if (luma <= ALPHA_LOW) a = 0;
    else if (luma >= ALPHA_HIGH) a = 255;
    else a = Math.round(((luma - ALPHA_LOW) / range) * 255);

    alpha[i] = a;
  }

  // Merge RGB + computed alpha into a single PNG
  await sharp(data, { raw: { width, height, channels: 3 } })
    .joinChannel(alpha, { raw: { width, height, channels: 1 } })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);

  // Optimized WebP variant
  await sharp(outputPath)
    .webp({ quality: 85, effort: 6, alphaQuality: 95 })
    .toFile(outputWebpPath);

  const newPng = statSync(outputPath).size;
  const newWebp = statSync(outputWebpPath).size;
  console.log("\n=== Result ===");
  console.log(`Source PNG:        ${kb(inputSize)}`);
  console.log(`Transparent PNG:   ${kb(newPng)}`);
  console.log(`Transparent WebP:  ${kb(newWebp)}  (recommended)`);
  console.log(`Thresholds used:   luma <= ${ALPHA_LOW} = transparent | luma >= ${ALPHA_HIGH} = opaque`);
})().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
