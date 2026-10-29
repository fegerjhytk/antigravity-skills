/**
 * company_classifier.js
 * Multi-tier classification engine to identify the client company
 * from filename, message text/caption, and PDF embedded vector text.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pdfParse from "pdf-parse";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const catalogPath = path.join(__dirname, "..", "companies.json");

let companyCatalog = [];
try {
  const data = JSON.parse(fs.readFileSync(catalogPath, "utf-8"));
  companyCatalog = data.companies || [];
} catch (e) {
  console.error("Failed to load companies.json:", e.message);
}

/**
 * Normalizes text for keyword matching.
 */
function normalize(str) {
  if (!str) return "";
  return str.toLowerCase().replace(/[^a-z0-9]/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Tier 1: Match against filename, caption, and known job code patterns.
 */
function classifyByText(text) {
  if (!text) return null;
  const norm = normalize(text);

  let bestMatch = null;
  let maxKeywordLength = 0;

  for (const company of companyCatalog) {
    for (const kw of company.keywords) {
      const normKw = normalize(kw);
      if (norm.includes(normKw)) {
        if (normKw.length > maxKeywordLength) {
          maxKeywordLength = normKw.length;
          bestMatch = {
            company: company.name,
            displayName: company.displayName,
            matchedKeyword: kw,
            tier: "Tier 1: Text / Caption / Filename",
            confidence: 0.95
          };
        }
      }
    }
  }

  return bestMatch;
}

/**
 * Tier 2: Inspect text inside PDF buffer.
 */
async function classifyByPdfContent(pdfBuffer) {
  try {
    const data = await pdfParse(pdfBuffer, { max: 2 });
    const text = data.text || "";
    if (text.length > 5) {
      const match = classifyByText(text);
      if (match) {
        return {
          ...match,
          tier: "Tier 2: PDF Vector Text Inspection",
          confidence: 0.90
        };
      }
    }
  } catch (err) {
    // Non-fatal, proceed to next tier
  }
  return null;
}

/**
 * Unified Classifier.
 * Evaluates item through Tier 1 -> Tier 2 -> Fallback.
 * @param {Object} item
 * @param {string} [item.filename]
 * @param {string} [item.caption]
 * @param {Buffer} [item.buffer]
 * @returns {Promise<{ company: string, displayName: string, tier: string, confidence: number }>}
 */
export async function classifyCompany(item) {
  // 1. Try filename & caption
  const combinedText = `${item.filename || ""} ${item.caption || ""}`;
  const textMatch = classifyByText(combinedText);
  if (textMatch) return textMatch;

  // 2. If it's a PDF, inspect internal text
  const isPdf = item.filename?.toLowerCase().endsWith(".pdf") || item.mimetype?.includes("pdf");
  if (isPdf && item.buffer) {
    const pdfMatch = await classifyByPdfContent(item.buffer);
    if (pdfMatch) return pdfMatch;
  }

  // 3. Fallback
  return {
    company: "_Unsorted",
    displayName: "Unsorted / Ambiguous",
    tier: "Fallback",
    confidence: 0.3
  };
}
