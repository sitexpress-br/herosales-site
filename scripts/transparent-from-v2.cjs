// Generates a clean transparent PNG from the v2 base image.
// v2 was generated with PURE BLACK background (max edge luma = 6.3),
// so we can use a tight luma threshold with zero halo.
//
// Run with: node scripts/transparent-from-v2.cjs

const sharp = require("sharp");
const { statSync } = require("node:fs");
const { resolve } = require("node:path");

const ASSETS = resolve(__dirname, "..", "src", "assets");
const inputPath = resolve(ASSETS, "hero-clinic-source-v2.png");
const outputPng = resolve(ASSETS, "hero-clinic-transparent-v2.png");
const outputWebp = resolve(ASSETS, "hero-clinic-transparent-v2.webp");

// HARDER cut — bg is genuinely black AND we want subject pixels fully opaque
// so the image looks saturated on light backgrounds (no semi-transparent haze)
const ALPHA_LOW = 8;    // luma below this → fully transparent
const ALPHA_HIGH = 10;  // luma above this → fully opaque (very narrow 2-step transition)

const kb = (n) => (n / 1024).toFixed(1) + " KB";

(async () => {
  const inputSize = statSync(inputPath).size;
  console.log("Source size:", kb(inputSize));

  const img = sharp(inputPath);
  const meta = await img.metadata();
  console.log(`Dimensions: ${meta.width} × ${meta.height}`);

  const { data, info } = await img
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height } = info;
  const pixels = width * height;
  const alpha = Buffer.alloc(pixels);
  const range = ALPHA_HIGH - ALPHA_LOW;

  for (let i = 0; i < pixels; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;

    let a;
    if (luma <= ALPHA_LOW) a = 0;
    else if (luma >= ALPHA_HIGH) a = 255;
    else a = Math.round(((luma - ALPHA_LOW) / range) * 255);
    alpha[i] = a;
  }

  await sharp(data, { raw: { width, height, channels: 3 } })
    .joinChannel(alpha, { raw: { width, height, channels: 1 } })
    .png({ compressionLevel: 9 })
    .toFile(outputPng);

  await sharp(outputPng)
    .webp({ quality: 86, effort: 6, alphaQuality: 100 })
    .toFile(outputWebp);

  const png = statSync(outputPng).size;
  const webp = statSync(outputWebp).size;
  console.log("\n=== Result ===");
  console.log(`Source PNG:                  ${kb(inputSize)}`);
  console.log(`Transparent PNG (v2):        ${kb(png)}`);
  console.log(`Transparent WebP (v2):       ${kb(webp)}  ← used by Hero`);
  console.log(`Thresholds:                  luma ≤ ${ALPHA_LOW} = transparent | luma ≥ ${ALPHA_HIGH} = opaque`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
