// Validates that the background of the new image is pure black (or close enough)
// to play nice with mix-blend-mode: screen.
// Samples pixels in the 4 corners (assumed background area) and a few edge regions.

const sharp = require("sharp");
const { resolve } = require("node:path");

const ASSETS = resolve(__dirname, "..", "src", "assets");
const inputPath = resolve(ASSETS, "hero-clinic-source-v2.png");

(async () => {
  const img = sharp(inputPath);
  const meta = await img.metadata();
  const { width, height } = meta;
  console.log(`Image: ${width} × ${height}`);

  const { data, info } = await img
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Sample N pixels in each corner / edge region
  const samplePoints = [
    { name: "top-left",     x: 10,                y: 10 },
    { name: "top-right",    x: width - 11,        y: 10 },
    { name: "bottom-left",  x: 10,                y: height - 11 },
    { name: "bottom-right", x: width - 11,        y: height - 11 },
    { name: "top-center",   x: Math.floor(width/2), y: 10 },
    { name: "bottom-center",x: Math.floor(width/2), y: height - 11 },
    { name: "mid-left-edge",  x: 10,              y: Math.floor(height/2) },
    { name: "mid-right-edge", x: width - 11,      y: Math.floor(height/2) },
  ];

  const samples = samplePoints.map((p) => {
    const i = (p.y * width + p.x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    return { ...p, r, g, b, luma };
  });

  console.log("\n=== Background Pixel Samples ===");
  console.log("name              | (x, y)          | RGB           | luma");
  console.log("------------------+-----------------+---------------+-------");
  for (const s of samples) {
    console.log(
      `${s.name.padEnd(17)} | (${String(s.x).padStart(4)},${String(s.y).padStart(4)})  | ` +
      `(${String(s.r).padStart(3)},${String(s.g).padStart(3)},${String(s.b).padStart(3)}) | ${s.luma.toFixed(1)}`
    );
  }

  // Aggregate stats across a wide sweep of edge pixels (border 20px)
  let totalR = 0, totalG = 0, totalB = 0, maxLuma = 0, count = 0;
  const border = 20;
  for (let y = 0; y < border; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const r = data[i], g = data[i+1], b = data[i+2];
      totalR += r; totalG += g; totalB += b;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma > maxLuma) maxLuma = luma;
      count++;
    }
  }
  for (let y = height - border; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3;
      const r = data[i], g = data[i+1], b = data[i+2];
      totalR += r; totalG += g; totalB += b;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma > maxLuma) maxLuma = luma;
      count++;
    }
  }

  console.log("\n=== Edge band statistics (top + bottom 20px strips) ===");
  console.log(`Average RGB: (${(totalR/count).toFixed(2)}, ${(totalG/count).toFixed(2)}, ${(totalB/count).toFixed(2)})`);
  console.log(`Max luma in edge band: ${maxLuma.toFixed(1)}`);

  if (maxLuma > 25) {
    console.log("\n⚠️  WARNING: Edge band still has non-trivial brightness — mix-blend-mode: screen may leak a visible rectangle.");
  } else if (maxLuma > 8) {
    console.log("\n✓ Mostly black, minor non-zero pixels. Screen blend should work nearly perfectly.");
  } else {
    console.log("\n✓ Pure-black background confirmed. Screen blend will be flawless.");
  }
})();
