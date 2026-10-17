#!/usr/bin/env node
/**
 * Pollinations (FLUX) Image Generation MCP Server
 *
 * Implements the Model Context Protocol (MCP) over stdio.
 * Generates high-quality images using FLUX.1 via Pollinations.ai (zero auth, 100% free)
 * and automatically streams them to the local disk (e.g. ~/Downloads).
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

function log(msg) {
  process.stderr.write(`[flux-mcp] ${msg}\n`);
}

const TOOLS = [
  {
    name: "flux_generate_image",
    description: "Generate high-quality photorealistic or artistic images using FLUX.1 via Pollinations (free, no login/API key required). Saves image directly to local disk.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: {
          type: "string",
          description: "Detailed description of the image to generate.",
        },
        fast: {
          type: "boolean",
          description: "Enable high-speed mode (uses 512x512 resolution for ~1.5s generation). Set to true for rapid prototyping.",
          default: false,
        },
        width: {
          type: "integer",
          description: "Image width in pixels (e.g. 512, 768, 1024). Defaults to 1024 (or 512 if fast=true).",
        },
        height: {
          type: "integer",
          description: "Image height in pixels (e.g. 512, 768, 1024). Defaults to 1024 (or 512 if fast=true).",
        },
        model: {
          type: "string",
          description: "Model to use: 'flux' (best quality/detail) or 'flux-realism' (optimized for portraits). Default is 'flux'.",
          enum: ["flux", "flux-realism"],
          default: "flux",
        },
        seed: {
          type: "integer",
          description: "Optional seed for deterministic generation.",
        },
        save_directory: {
          type: "string",
          description: "Directory path to save the generated image. Defaults to /Users/deep/Downloads.",
          default: "/Users/deep/Downloads",
        },
        filename: {
          type: "string",
          description: "Optional custom filename (e.g. 'cyberpunk_city.jpg'). If not provided, a slug from the prompt with a timestamp will be used.",
        },
      },
      required: ["prompt"],
    },
  },
];

function sanitizeFilename(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
}

async function handleToolCall(name, args) {
  if (name !== "flux_generate_image") {
    throw new Error(`Unknown tool: ${name}`);
  }

  const prompt = args.prompt;
  if (!prompt || typeof prompt !== "string") {
    throw new Error("Missing or invalid 'prompt' parameter.");
  }

  const isFast = Boolean(args.fast);
  const defaultDim = isFast ? 512 : 1024;
  const width = Number(args.width) || defaultDim;
  const height = Number(args.height) || defaultDim;
  const model = args.model || "flux";
  const seed = args.seed || Math.floor(Math.random() * 10000000);
  const saveDir = args.save_directory
    ? path.resolve(args.save_directory.replace(/^~/, process.env.HOME || ""))
    : path.join(process.env.HOME || "/Users/deep", "Downloads");

  if (!fs.existsSync(saveDir)) {
    fs.mkdirSync(saveDir, { recursive: true });
  }

  const slug = sanitizeFilename(prompt) || "image";
  const finalFilename = args.filename
    ? (args.filename.endsWith(".jpg") || args.filename.endsWith(".png") ? args.filename : `${args.filename}.jpg`)
    : `flux_${slug}_${Date.now()}.jpg`;

  const targetPath = path.join(saveDir, finalFilename);

  const encodedPrompt = encodeURIComponent(prompt);
  const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=${width}&height=${height}&model=${model}&seed=${seed}&nologo=true`;

  const startTime = Date.now();
  log(`Requesting FLUX image (${width}x${height}): ${url}`);

  const response = await fetch(url, {
    headers: {
      "User-Agent": "Antigravity-Flux-MCP/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`Pollinations API returned status ${response.status}: ${response.statusText}`);
  }

  // Stream directly to disk for maximum throughput
  await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(targetPath));

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);
  const stats = fs.statSync(targetPath);
  log(`Saved ${stats.size} bytes in ${durationSec}s to ${targetPath}`);

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            status: "success",
            message: "Image generated successfully with FLUX.1",
            duration: `${durationSec}s`,
            local_path: targetPath,
            file_url: `file://${targetPath}`,
            prompt: prompt,
            model: model,
            resolution: `${width}x${height}`,
            size_bytes: stats.size,
            source_url: url,
          },
          null,
          2
        ),
      },
    ],
    isError: false,
  };
}

function sendResponse(response) {
  process.stdout.write(JSON.stringify(response) + "\n");
}

function processMessage(msg) {
  const { id, method, params } = msg;

  if (method === "initialize") {
    sendResponse({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "flux-image-gen", version: "1.0.0" },
      },
    });
  } else if (method === "notifications/initialized") {
    log("Client initialized.");
  } else if (method === "ping") {
    sendResponse({ jsonrpc: "2.0", id, result: {} });
  } else if (method === "tools/list") {
    sendResponse({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
  } else if (method === "tools/call") {
    handleToolCall(params?.name, params?.arguments || {})
      .then((res) => sendResponse({ jsonrpc: "2.0", id, result: res }))
      .catch((err) =>
        sendResponse({
          jsonrpc: "2.0",
          id,
          result: {
            content: [{ type: "text", text: `Error: ${err.message}` }],
            isError: true,
          },
        })
      );
  } else {
    if (id !== undefined) {
      sendResponse({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  }
}

// Read newline-delimited JSON-RPC from stdin
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false,
});

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const msg = JSON.parse(trimmed);
    processMessage(msg);
  } catch (e) {
    log("Failed to parse JSON: " + e.message);
  }
});

log("Pollinations FLUX MCP server started on stdio.");
