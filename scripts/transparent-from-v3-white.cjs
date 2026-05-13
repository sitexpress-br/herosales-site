// Color-distance background removal for v3 image (off-white background).
// Strategy: auto-sample the actual bg color from corners, then for each pixel
// compute RGB distance to bg color. Pixels close to bg → transparent.
// This works better than luma threshold for desaturated/off-white backgrounds.

const sharp = require("sharp");
const { statSync } = require("node:fs");
const { resolve } = require("node:path");

const ASSETS = resolve(__dirname, "..", "src", "assets");
const inputPath = resolve(ASSETS, "hero-clinic-source-v3.png");
const outputPng = resolve(ASSETS, "hero-clinic-transparent-v3.png");
const outputWebp = resolve(ASSETS, "hero-clinic-transparent-v3.webp");

// Simple binary cut, no blur (cleaner edges, less artifacts)
const NEAR_BG_DIST = 12;
const FAR_BG_DIST = 32;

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

  // Auto-sample the bg color from the 4 corners (10px inset)
  const cornerSample = (x, y) => {
    let sumR = 0, sumG = 0, sumB = 0;
    const radius = 8;
    let count = 0;
    for (let dy = 0; dy < radius; dy++)
      for (let dx = 0; dx < radius; dx++) {
        const px = x + dx, py = y + dy;
        if (px < 0 || px >= width || py < 0 || py >= height) continue;
        const i = (py * width + px) * 3;
        sumR += data[i]; sumG += data[i+1]; sumB += data[i+2]; count++;
      }
    return [sumR / count, sumG / count, sumB / count];
  };
  const corners = [
    cornerSample(0, 0),
    cornerSample(width - 8, 0),
    cornerSample(0, height - 8),
    cornerSample(width - 8, height - 8),
  ];
  const bgR = corners.reduce((s, c) => s + c[0], 0) / corners.length;
  const bgG = corners.reduce((s, c) => s + c[1], 0) / corners.length;
  const bgB = corners.reduce((s, c) => s + c[2], 0) / corners.length;
  console.log(`Auto-detected bg color: RGB(${bgR.toFixed(1)}, ${bgG.toFixed(1)}, ${bgB.toFixed(1)})`);

  const range = FAR_BG_DIST - NEAR_BG_DIST;
  const alpha = Buffer.alloc(pixels);
  for (let i = 0; i < pixels; i++) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    const dr = r - bgR, dg = g - bgG, db = b - bgB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    let a;
    if (dist <= NEAR_BG_DIST) a = 0;
    else if (dist >= FAR_BG_DIST) a = 255;
    else a = Math.round(((dist - NEAR_BG_DIST) / range) * 255);
    alpha[i] = a;
  }

  await sharp(data, { raw: { width, height, channels: 3 } })
    .joinChannel(alpha, { raw: { width, height, channels: 1 } })
    .png({ compressionLevel: 9 })
    .toFile(outputPng);

  await sharp(outputPng)
    .webp({ quality: 86, effort: 6, alphaQuality: 100 })
    .toFile(outputWebp);

  console.log("\n=== Result ===");
  console.log(`Source PNG:                  ${kb(inputSize)}`);
  console.log(`Transparent PNG (v3):        ${kb(statSync(outputPng).size)}`);
  console.log(`Transparent WebP (v3):       ${kb(statSync(outputWebp).size)}  ← used by Hero`);
  console.log(`Thresholds:                  dist ≤ ${NEAR_BG_DIST} = transparent | dist ≥ ${FAR_BG_DIST} = opaque`);
})().catch((err) => { console.error(err); process.exit(1); });
