#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

// Parse CLI flags
const args = process.argv.slice(2);
let format = "jpg";    // Default is always JPEG unless explicitly specified ("jpg", "png", "pdf")
let ppi = 300;          // 300 PPI default from Image Export.jsx
let artboards = "all";  // "all" or specific index e.g. "1"
let destFolder = null;  // optional custom destination override

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--format" && args[i + 1]) {
    format = args[i + 1].toLowerCase();
    if (format === "jpeg") format = "jpg";
    i++;
  } else if (args[i] === "--ppi" && args[i + 1]) {
    ppi = parseInt(args[i + 1], 10);
    i++;
  } else if (args[i] === "--artboards" && args[i + 1]) {
    artboards = args[i + 1];
    i++;
  } else if (args[i] === "--dest" && args[i + 1]) {
    destFolder = args[i + 1];
    i++;
  }
}

// Locate Adobe Illustrator application
const appPath = "/Applications/Adobe Illustrator 2026/Adobe Illustrator.app";
if (!fs.existsSync(appPath)) {
  console.error(JSON.stringify({ error: "Adobe Illustrator 2026 not found at " + appPath }));
  process.exit(1);
}

// Generate ExtendScript code mirroring Image Export.jsx
const extendScript = `
(function() {
  if (app.documents.length === 0) {
    return "ERROR:No open document in Adobe Illustrator";
  }
  var doc = app.documents[0];
  app.activeDocument = doc;

  // Document name without extension
  var docName = doc.name.replace(/\\.[^\\.]+$/, "");
  // Sanitize name matching Image Export.jsx lines 574-576
  var safeDocName = docName.replace(/[\\\\\\/\\:\\*\\?\\\"\\<\\>\\|]/g, "_");
  safeDocName = safeDocName.replace(/[^a-zA-Z0-9_\\s\\-]/g, "_");
  safeDocName = safeDocName.replace(/_+/g, "_");

  // STRICT ZERO-DRIVE POLICY: Never read ImageExport_settings.json and never write to Google Drive / CloudStorage.
  // Always export strictly to ~/Desktop/Output (or a verified local Desktop path).
  var desktopFolder = new Folder("~/Desktop");
  var outputFolder = new Folder(desktopFolder.fsName + "/Output");

  var customArg = ${destFolder ? `"${destFolder.replace(/\\/g, "/")}"` : 'null'};
  if (customArg) {
    var lowerCustom = customArg.toLowerCase();
    if (lowerCustom.indexOf("drive") !== -1 || lowerCustom.indexOf("cloudstorage") !== -1 || lowerCustom.indexOf("dropbox") !== -1 || lowerCustom.indexOf("onedrive") !== -1) {
      return "ERROR:Forbidden destination path. Uploading or writing to any Drive/CloudStorage is strictly prohibited.";
    }
    outputFolder = new Folder(customArg);
  } else {
    if (!outputFolder.exists) outputFolder.create();
    if ("${format}" === "png") {
      outputFolder = new Folder(outputFolder.fsName + "/PNG");
    } else if ("${format}" === "pdf") {
      outputFolder = new Folder(outputFolder.fsName + "/PDF");
    }
  }

  if (!outputFolder.exists) outputFolder.create();

  // Convert to RGB if needed (always RGB for JPG/PNG exports)
  if (doc.documentColorSpace !== DocumentColorSpace.RGB) {
    var originalInteraction = app.userInteractionLevel;
    app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;
    try {
      app.executeMenuCommand("doc-color-rgb");
      doc = app.activeDocument;
    } catch (e) {}
    app.userInteractionLevel = originalInteraction;
  }

  // 300 PPI Scale matching Image Export.jsx line 651
  var scale = (${ppi} / 72) * 100;
  var isPng = "${format}" === "png";
  var opts;
  var exportType;

  if (isPng) {
    opts = new ExportOptionsPNG24();
    opts.artBoardClipping = true;
    opts.horizontalScale  = scale;
    opts.verticalScale    = scale;
    opts.antiAliasing     = true;
    opts.transparency     = true;
    opts.matte            = false;
    exportType = ExportType.PNG24;
  } else {
    opts = new ExportOptionsJPEG();
    opts.artBoardClipping = true;
    opts.horizontalScale  = scale;
    opts.verticalScale    = scale;
    opts.antiAliasing     = true;
    opts.qualitySetting   = 100; // Maximum quality
    opts.optimization     = true;
    opts.blurAmount       = 0;
    exportType = ExportType.JPEG;
  }

  var fileExt = isPng ? ".png" : ".jpg";

  // Helper: check if an artboard has any visible top-level artwork overlapping its bounds
  function hasArtworkOnArtboard(abRect) {
    var abMinX = Math.min(abRect[0], abRect[2]);
    var abMaxX = Math.max(abRect[0], abRect[2]);
    var abMinY = Math.min(abRect[1], abRect[3]);
    var abMaxY = Math.max(abRect[1], abRect[3]);

    function checkContainer(container) {
      if (container.visible === false) return false;
      var items = container.pageItems;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.hidden || it.guides) continue;
        try {
          var b = it.visibleBounds || it.geometricBounds;
          if (!b) continue;
          var iMinX = Math.min(b[0], b[2]);
          var iMaxX = Math.max(b[0], b[2]);
          var iMinY = Math.min(b[1], b[3]);
          var iMaxY = Math.max(b[1], b[3]);
          if (iMaxX > abMinX && iMinX < abMaxX && iMaxY > abMinY && iMinY < abMaxY) {
            return true;
          }
        } catch (e) {}
      }
      if (container.layers) {
        for (var l = 0; l < container.layers.length; l++) {
          if (checkContainer(container.layers[l])) return true;
        }
      }
      return false;
    }

    for (var k = 0; k < doc.layers.length; k++) {
      if (checkContainer(doc.layers[k])) return true;
    }
    return false;
  }

  function isDraftOrSkipArtboard(abName) {
    if (!abName) return false;
    var lowerName = abName.toLowerCase();
    if (lowerName.charAt(0) === "_") return true;
    if (lowerName.indexOf("draft") !== -1 || lowerName.indexOf("skip") !== -1) return true;
    return false;
  }

  // Artboards to export: "all", "active", or comma/range spec like "2,4" or "1-3"
  var artboardIndices = [];
  var skippedArtboards = [];
  var totalArtboards = doc.artboards.length;
  var mode = "${artboards}".replace(/^\\s+|\\s+$/g, "").toLowerCase();

  if (mode === "all") {
    for (var a = 0; a < totalArtboards; a++) {
      var ab = doc.artboards[a];
      if (isDraftOrSkipArtboard(ab.name)) {
        skippedArtboards.push((a + 1) + " (draft/skip: " + ab.name + ")");
        continue;
      }
      if (totalArtboards > 1 && !hasArtworkOnArtboard(ab.artboardRect)) {
        skippedArtboards.push((a + 1) + " (empty)");
        continue;
      }
      artboardIndices.push(a);
    }
    // Fallback if all were filtered out
    if (artboardIndices.length === 0 && totalArtboards > 0) {
      artboardIndices.push(0);
    }
  } else if (mode === "active") {
    artboardIndices.push(doc.artboards.getActiveArtboardIndex());
  } else {
    var seen = {};
    var tokens = mode.split(",");
    for (var t = 0; t < tokens.length; t++) {
      var tok = tokens[t].replace(/^\\s+|\\s+$/g, "");
      if (!tok) continue;
      if (tok.indexOf("-") !== -1) {
        var rangeParts = tok.split("-");
        var startNum = parseInt(rangeParts[0], 10);
        var endNum = parseInt(rangeParts[1], 10);
        if (!isNaN(startNum) && !isNaN(endNum)) {
          var lo = Math.min(startNum, endNum);
          var hi = Math.max(startNum, endNum);
          for (var n = lo; n <= hi; n++) {
            var idx = n - 1;
            if (idx >= 0 && idx < totalArtboards && !seen[idx]) {
              seen[idx] = true;
              artboardIndices.push(idx);
            }
          }
        }
      } else {
        var reqIdx = parseInt(tok, 10) - 1;
        if (!isNaN(reqIdx) && reqIdx >= 0 && reqIdx < totalArtboards && !seen[reqIdx]) {
          seen[reqIdx] = true;
          artboardIndices.push(reqIdx);
        }
      }
    }
    if (artboardIndices.length === 0) {
      artboardIndices.push(0);
    }
  }

  var exportedList = [];
  var origLevel = app.userInteractionLevel;
  var origActiveIndex = doc.artboards.getActiveArtboardIndex();
  app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

  try {
    for (var k = 0; k < artboardIndices.length; k++) {
      var idx = artboardIndices[k];
      doc.artboards.setActiveArtboardIndex(idx);
      var abNumber = idx + 1;
      var finalFile = new File(outputFolder.fsName + "/" + safeDocName + "_" + abNumber + fileExt);
      if (finalFile.exists) {
        try { finalFile.remove(); } catch (e) {}
      }
      doc.exportFile(finalFile, exportType, opts);
      exportedList.push(finalFile.fsName);
    }
  } finally {
    doc.artboards.setActiveArtboardIndex(origActiveIndex);
    app.userInteractionLevel = origLevel;
  }

  return "OK:::" + doc.name + ":::" + totalArtboards + ":::" + outputFolder.fsName + ":::" + exportedList.join(";;;") + ":::" + skippedArtboards.join(", ");
})();
`;

try {
  const scriptContent = `tell application "${appPath}" to do javascript ${JSON.stringify(extendScript)}`;
  const output = execFileSync("osascript", ["-e", scriptContent], {
    encoding: "utf-8",
    timeout: 180000,
  }).trim();

  if (output.startsWith("ERROR:")) {
    console.error(JSON.stringify({ error: output.replace("ERROR:", "") }));
    process.exit(1);
  }

  const parts = output.split(":::");
  if (parts[0] !== "OK" || parts.length < 5) {
    console.error(JSON.stringify({ error: "Unexpected export output", raw: output }));
    process.exit(1);
  }

  const docName = parts[1];
  const totalArtboards = parseInt(parts[2], 10);
  const outFolder = parts[3];
  let files = parts[4] ? parts[4].split(";;;") : [];
  const skippedArtboards = parts[5] ? parts[5].trim() : "";

  function resolveActualFile(filePath) {
    if (fs.existsSync(filePath)) return filePath;
    const dir = path.dirname(filePath);
    const base = path.basename(filePath);

    // 1. Illustrator replaces each individual space character with a hyphen
    const eachSpaceHyphen = path.join(dir, base.replace(/ /g, "-"));
    if (fs.existsSync(eachSpaceHyphen)) return eachSpaceHyphen;

    // 2. Clumped spaces to hyphen
    const clumpedHyphen = path.join(dir, base.replace(/\s+/g, "-"));
    if (fs.existsSync(clumpedHyphen)) return clumpedHyphen;

    // 3. Underscore fallback
    const underscorePath = path.join(dir, base.replace(/[\s-]+/g, "_"));
    if (fs.existsSync(underscorePath)) return underscorePath;

    // 4. Match by artboard suffix and extension from directory listing
    try {
      const matchSuffix = base.match(/_(\d+)(\.[a-zA-Z0-9]+)$/);
      if (matchSuffix) {
        const [, abNum, fileExt] = matchSuffix;
        const targetSuffix = "_" + abNum + fileExt.toLowerCase();
        const found = fs.readdirSync(dir).filter(f => f.toLowerCase().endsWith(targetSuffix) && !f.startsWith("."));
        if (found.length === 1) return path.join(dir, found[0]);
        if (found.length > 1) {
          found.sort((a, b) => fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs);
          return path.join(dir, found[0]);
        }
      }
    } catch (e) {}

    return filePath;
  }

  // If format is PDF, convert exported high-res artboards into PDF files
  if (format === "pdf") {
    const singlePdfFiles = [];
    for (const rawImgPath of files) {
      const imgPath = resolveActualFile(rawImgPath);
      const pdfPath = imgPath.replace(/\.[^.]+$/, ".pdf");
      try {
        execFileSync("sips", ["-s", "format", "pdf", imgPath, "--out", pdfPath], { stdio: "ignore" });
        if (fs.existsSync(pdfPath)) {
          singlePdfFiles.push(pdfPath);
        }
      } catch (e) {
        if (fs.existsSync(imgPath)) singlePdfFiles.push(imgPath);
      }
    }

    // When exporting all artboards as PDF, combine them into a single multi-page presentation PDF
    if (singlePdfFiles.length > 1 && artboards === "all") {
      const baseName = docName.replace(/\.[^.]+$/, "").replace(/\s+/g, "-");
      const combinedPdfPath = path.join(outFolder, `${baseName}.pdf`);
      try {
        const swiftCombineScript = `
import Foundation
import PDFKit

let combinedDoc = PDFDocument()
let args = CommandLine.arguments
let dest = args[1]
let pdfs = args.dropFirst(2)

for p in pdfs {
  if let d = PDFDocument(url: URL(fileURLWithPath: p)), let page = d.page(at: 0) {
    combinedDoc.insert(page, at: combinedDoc.pageCount)
  }
}
combinedDoc.write(to: URL(fileURLWithPath: dest))
`;
        execFileSync("swift", ["-e", swiftCombineScript, combinedPdfPath, ...singlePdfFiles], { stdio: "ignore" });
        if (fs.existsSync(combinedPdfPath)) {
          files = [combinedPdfPath];
        } else {
          files = singlePdfFiles;
        }
      } catch (err) {
        files = singlePdfFiles;
      }
    } else {
      files = singlePdfFiles;
    }
  } else {
    files = files.map(resolveActualFile);
  }

  console.log(JSON.stringify({
    success: true,
    document: docName,
    totalArtboards,
    exportedCount: files.length,
    skippedArtboards: skippedArtboards || null,
    outputFolder: outFolder,
    format,
    ppi,
    files
  }, null, 2));

} catch (err) {
  console.error(JSON.stringify({ error: err.message }));
  process.exit(1);
}
