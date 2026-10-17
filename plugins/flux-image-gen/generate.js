#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const args = process.argv.slice(2);
const isFast = args.includes("--fast");
const cleanArgs = args.filter((a) => a !== "--fast");
const prompt = cleanArgs.join(" ") || "A serene Japanese zen garden with cherry blossoms, morning mist, 8k";

const dim = isFast ? 512 : 1024;
const width = dim;
const height = dim;
const model = "flux";
const saveDir = path.join(process.env.HOME || "/Users/deep", "Downloads");

console.log(`\n🎨 Generating with FLUX.1 (${width}x${height}${isFast ? " [FAST MODE]" : ""}): "${prompt}"...`);
const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&model=${model}&nologo=true`;

const start = Date.now();
const res = await fetch(url, { headers: { "User-Agent": "Antigravity-Flux-MCP/1.0" } });
if (!res.ok) {
  console.error(`Failed with status: ${res.status} ${res.statusText}`);
  process.exit(1);
}

const filename = `flux_${Date.now()}.jpg`;
const filePath = path.join(saveDir, filename);

await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(filePath));
console.log(`✅ Saved in ${((Date.now() - start) / 1000).toFixed(2)}s to:`);
console.log(`file://${filePath}\n`);
