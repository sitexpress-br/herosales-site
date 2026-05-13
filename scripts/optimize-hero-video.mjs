// Optimizes the Higgsfield-rendered hero video:
//   1. Strips audio
//   2. Re-encodes MP4 (H.264, CRF 28, web-tuned, moov atom at start)
//   3. Encodes WebM variant (VP9, lower bitrate)
// Inputs:  src/assets/hero-clinic-animation.mp4 (raw download)
// Outputs: src/assets/hero-clinic-animation.mp4  (overwritten, optimized)
//          src/assets/hero-clinic-animation.webm
//
// Run with: node scripts/optimize-hero-video.mjs

import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { statSync, copyFileSync, unlinkSync, existsSync } from "node:fs";
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS = resolve(__dirname, "..", "src", "assets");
const ffmpegPath = ffmpegInstaller.path;

const input = resolve(ASSETS, "hero-clinic-animation.mp4");
const tmpMp4 = resolve(ASSETS, "hero-clinic-animation.tmp.mp4");
const outputMp4 = resolve(ASSETS, "hero-clinic-animation.mp4");
const outputWebm = resolve(ASSETS, "hero-clinic-animation.webm");

const inputSize = statSync(input).size;
const kb = (n) => (n / 1024).toFixed(1) + " KB";

// Backup original under a temp name first (so we don't lose the source)
copyFileSync(input, tmpMp4);

console.log("Encoding optimized MP4 (no audio, H.264 CRF 28, faststart, blacks crushed for screen-blend)...");
// colorlevels rimin/gimin/bimin = 7/255 ≈ 0.0275 — anything dimmer than ~7 → clamped to 0
// This guarantees pure-black areas remain (0,0,0) so mix-blend-mode: screen makes them fully transparent.
execFileSync(
  ffmpegPath,
  [
    "-y",
    "-i", tmpMp4,
    "-an",                                 // strip audio
    "-c:v", "libx264",
    "-preset", "slow",
    "-crf", "28",
    "-pix_fmt", "yuv420p",
    "-movflags", "+faststart",            // moov atom at start for streaming
    "-vf", "colorlevels=rimin=0.027:gimin=0.027:bimin=0.027,scale=trunc(iw/2)*2:trunc(ih/2)*2",
    outputMp4,
  ],
  { stdio: "inherit" }
);

console.log("\nEncoding WebM (VP9)...");
execFileSync(
  ffmpegPath,
  [
    "-y",
    "-i", tmpMp4,
    "-an",
    "-c:v", "libvpx-vp9",
    "-b:v", "0",
    "-crf", "34",
    "-row-mt", "1",
    "-deadline", "good",
    "-cpu-used", "2",
    outputWebm,
  ],
  { stdio: "inherit" }
);

if (existsSync(tmpMp4)) unlinkSync(tmpMp4);

const newMp4 = statSync(outputMp4).size;
const newWebm = statSync(outputWebm).size;

console.log("\n=== Result ===");
console.log(`Source MP4 (with audio): ${kb(inputSize)}`);
console.log(`Optimized MP4 (no audio): ${kb(newMp4)}  (-${((1 - newMp4 / inputSize) * 100).toFixed(1)}%)`);
console.log(`WebM (no audio):          ${kb(newWebm)}  (-${((1 - newWebm / inputSize) * 100).toFixed(1)}%)`);
