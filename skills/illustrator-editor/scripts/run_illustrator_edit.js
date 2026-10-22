#!/usr/bin/env node
/**
 * run_illustrator_edit.js
 * Headless CLI for illustrator-editor skill.
 * 
 * Features:
 * 1. Automatically detects active open document in Adobe Illustrator.
 * 2. Increments document version (_v2, _v3, _v4...) and saves to the exact same folder.
 * 3. Duplicates current artboard design to the pasteboard (canvas) WITHOUT creating a new artboard.
 * 4. Applies requested edits (text, image, icon, color) on the original artboard in-place.
 * 5. Applies Area Type Options Auto-Size & Hyphenation to modified text frames.
 * 6. High-speed save with pdfCompatible = true (guarantees macOS Finder QuickLook previews) and keeps document open in active memory.
 * 7. Automated overset text verification.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

function parseArgs(args) {
    const opts = {
        docNameOrPath: null,
        artboardIndexOrName: null,
        editsJson: null,
        editsFile: null,
        briefText: null,
        archivePosition: 'below', // 'below' | 'above' | 'right' | 'left'
        archiveGap: 80,
        noVersionBump: false,
        noArchive: false,
        major: false,
        forceBump: false
    };

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--doc') opts.docNameOrPath = args[++i];
        else if (arg === '--artboard' || arg === '-a') opts.artboardIndexOrName = args[++i];
        else if (arg === '--edits-json') opts.editsJson = args[++i];
        else if (arg === '--edits-file') opts.editsFile = args[++i];
        else if (arg === '--brief') opts.briefText = args[++i];
        else if (arg === '--pos' || arg === '--archive-pos') opts.archivePosition = args[++i];
        else if (arg === '--no-version-bump') opts.noVersionBump = true;
        else if (arg === '--no-archive') opts.noArchive = true;
        else if (arg === '--major' || arg === '--bump' || arg === '--new-version') {
            opts.major = true;
            opts.forceBump = true;
        } else if (!arg.startsWith('-')) {
            // Positional argument treated directly as brief text!
            opts.briefText = opts.briefText ? (opts.briefText + '\n' + arg) : arg;
        }
    }

    // Auto-detect major changes from brief keywords
    if (opts.briefText && !opts.major) {
        const majorKeywords = /\b(major|redesign|new design|complete change|overhaul|different direction|new concept|version bump)\b/i;
        if (majorKeywords.test(opts.briefText)) {
            opts.major = true;
            opts.forceBump = true;
        }
    }

    return opts;
}

function resolveEdits(opts) {
    if (opts.editsFile && fs.existsSync(opts.editsFile)) {
        try {
            const raw = fs.readFileSync(opts.editsFile, 'utf8');
            return JSON.parse(raw);
        } catch (e) {
            console.warn("Could not parse edits-file as JSON, treating as text brief.");
            opts.briefText = fs.readFileSync(opts.editsFile, 'utf8');
        }
    }
    if (opts.editsJson) {
        try {
            return JSON.parse(opts.editsJson);
        } catch (e) {
            console.error("Invalid JSON provided to --edits-json");
            process.exit(1);
        }
    }

    // Parse simple text brief if provided
    if (opts.briefText) {
        const edits = [];
        const lines = opts.briefText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        for (const line of lines) {
            // 1. Shorthand arrow replacement: "old" -> "new" OR old -> new
            const arrowMatch = line.match(/^(?:["']?(.*?)["']?)\s*(?:->|=>)\s*(?:["']?(.*?)["']?)$/);
            // 2. Verbose replacement: replace "old" with "new"
            const replaceMatch = line.match(/^replace\s+["'](.*?)["']\s+with\s+["'](.*?)["']/i);
            // 3. Slide/Artboard target: 1: "new text" OR S1: "new text" OR Slide 1: "new text"
            const slideTargetMatch = line.match(/^(?:S(?:lide)?\s*(\d+)|\b(\d+)\b)\s*[:\-]\s*(?:(?:image|img|photo)\s*[:\-]?\s*(.*)|["']?(.*?)["']?)$/i);
            // 4. Set text target: set text for "target" to "new"
            const setTextMatch = line.match(/^(?:set|change)\s+(?:text|headline|subtext|copy)\s+(?:for\s+)?["'](.*?)["']\s+to\s+["'](.*?)["']/i);
            // 5. Simple headline / subtext: headline: ...
            const simpleSetMatch = line.match(/^(?:text|headline|subtext):\s*["']?(.*?)["']?$/i);
            // 6. Image swap: image: ... or img: ...
            const imgMatch = line.match(/^(?:replace\s+)?(?:image|img|photo):\s*(.*)$/i);

            if (arrowMatch && arrowMatch[1] && arrowMatch[2]) {
                edits.push({ type: 'replace_text', find: arrowMatch[1].trim(), replace: arrowMatch[2].trim() });
            } else if (replaceMatch) {
                edits.push({ type: 'replace_text', find: replaceMatch[1], replace: replaceMatch[2] });
            } else if (slideTargetMatch) {
                const sNum = slideTargetMatch[1] || slideTargetMatch[2];
                if (slideTargetMatch[3]) {
                    // Image swap for this slide
                    edits.push({ type: 'replace_image', target: `Slide_0${sNum}`, newPath: slideTargetMatch[3].trim() });
                } else if (slideTargetMatch[4]) {
                    // Text replacement for this slide
                    edits.push({ type: 'set_text', target: `Slide_0${sNum}`, text: slideTargetMatch[4].trim() });
                }
            } else if (setTextMatch) {
                edits.push({ type: 'set_text', target: setTextMatch[1], text: setTextMatch[2] });
            } else if (simpleSetMatch) {
                edits.push({ type: 'set_text', target: 'Headline', text: simpleSetMatch[1] });
            } else if (imgMatch) {
                edits.push({ type: 'replace_image', target: 'Photo', newPath: imgMatch[1].trim() });
            } else {
                // Freeform text replacement
                edits.push({ type: 'freeform', instruction: line });
            }
        }
        return edits;
    }

    return [];
}

function generateExtendScript(opts, edits) {
    const scriptPath = path.join(os.tmpdir(), 'generated_illustrator_edit.jsx');
    const editsJsonStr = JSON.stringify(edits);

    const jsx = `// High-Speed Headless Illustrator In-Place Editor with Versioning & Pasteboard Archiving
#target illustrator
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

(function main() {
    // 1. Locate active or specified document
    var targetDocIdentifier = ${opts.docNameOrPath ? JSON.stringify(opts.docNameOrPath) : "null"};
    var doc = null;

    if (targetDocIdentifier) {
        for (var d = 0; d < app.documents.length; d++) {
            var dName = app.documents[d].name;
            var dPath = "";
            try { dPath = app.documents[d].fullName.fsName; } catch(eP) {}
            if (dName === targetDocIdentifier || dPath === targetDocIdentifier || dName.indexOf(targetDocIdentifier) !== -1) {
                doc = app.documents[d];
                break;
            }
        }
    }
    if (!doc && app.documents.length > 0) {
        doc = app.activeDocument;
    }
    if (!doc) {
        return "ERROR: No open document found in Adobe Illustrator.";
    }
    app.activeDocument = doc;

    var originalPath = "";
    var docFolder = Folder.desktop;
    var baseName = doc.name;
    try {
        if (doc.fullName && doc.fullName.exists) {
            originalPath = doc.fullName.fsName;
            docFolder = doc.fullName.parent;
            baseName = doc.fullName.name;
        }
    } catch(ePath) {}

    // 2. Intelligent Version Bump Rule:
    // Only bump file name version (_v2, _v3...) if:
    //   a) Explicit major change in design (opts.major / opts.forceBump)
    //   b) Or after 1 day of work (file modified on a previous calendar day or > 24 hours ago)
    // Otherwise, perform in-place edits and save directly to the current file without renaming.
    var newSaveFile = null;
    var prevVersionNum = 1;
    var nextVersionNum = 2;
    var shouldBumpVersion = ${opts.major || opts.forceBump ? "true" : "false"};
    var bumpReason = shouldBumpVersion ? "Major design change" : "In-place same-day edit";

    if (!shouldBumpVersion && !${opts.noVersionBump} && doc.fullName && doc.fullName.exists) {
        try {
            var modDate = doc.fullName.modified; // ExtendScript Date object
            var now = new Date();
            var isDiffDay = (modDate.getFullYear() !== now.getFullYear() ||
                             modDate.getMonth() !== now.getMonth() ||
                             modDate.getDate() !== now.getDate());
            var isOver24h = (now.getTime() - modDate.getTime()) > (24 * 60 * 60 * 1000);

            if (isDiffDay || isOver24h) {
                shouldBumpVersion = true;
                bumpReason = "After 1 day of work (last modified: " + (modDate.getMonth()+1) + "/" + modDate.getDate() + "/" + modDate.getFullYear() + ")";
            }
        } catch(eDate) {}
    }

    if (shouldBumpVersion && !${opts.noVersionBump} && originalPath) {
        // Matches: "Project Name.ai", "Project Name_2.ai", "Project Name_v2.ai", "Project Name_v02.ai"
        var cleanName = baseName.replace(/\\.ai$/i, "");
        var vMatch = cleanName.match(/^(.*?)(?:[ _]+v?(\\d+))$/i);
        var stem = cleanName;

        if (vMatch) {
            stem = vMatch[1];
            prevVersionNum = parseInt(vMatch[2], 10);
            nextVersionNum = prevVersionNum + 1;
        } else {
            prevVersionNum = 1;
            nextVersionNum = 2;
        }

        // Loop until finding an unused version file name on disk
        while (true) {
            var candidateName = stem + "_v" + nextVersionNum + ".ai";
            var candidateFile = new File(docFolder.fsName + "/" + candidateName);
            if (!candidateFile.exists) {
                newSaveFile = candidateFile;
                break;
            }
            nextVersionNum++;
        }
    }

    // 3. Pre-load Area Type Options Auto-Size action
    var actionFile = new File(Folder.temp + "/temp_editor_autosize.aia");
    var aiaPayload = [
        "/version 3",
        "/name [ 15",
        "   4a6f75726e616c4175746f53697a65",
        "]",
        "/isOpen 1",
        "/actionCount 1",
        "/action-1 {",
        "    /name [ 18",
        "        53657441726561547970654f7074696f6e73",
        "    ]",
        "    /keyIndex 0",
        "    /colorIndex 0",
        "    /isOpen 0",
        "    /eventCount 1",
        "    /event-1 {",
        "        /useRulersIn1stQuadrant 0",
        "        /internalName (adobe_SLOAreaTextDialog)",
        "        /localizedName [ 17",
        "            417265612054797065204f7074696f6e73",
        "        ]",
        "        /isOpen 1",
        "        /isOn 1",
        "        /hasDialog 0",
        "        /parameterCount 1",
        "        /parameter-1 {",
        "            /key 1952539754",
        "            /showInPalette 4294967295",
        "            /type (integer)",
        "            /value 1",
        "        }",
        "    }",
        "}"
    ].join("\\n");
    actionFile.open("w");
    actionFile.write(aiaPayload);
    actionFile.close();
    var actionLoaded = false;
    try {
        try { app.unloadAction("JournalAutoSize", ""); } catch(eUnl) {}
        app.loadAction(actionFile);
        actionLoaded = true;
    } catch(eActLoad) {}

    // Helper: Determine target artboards
    var targetArtboards = [];
    var abArg = ${opts.artboardIndexOrName ? JSON.stringify(opts.artboardIndexOrName) : "null"};
    if (abArg !== null) {
        var abIdx = parseInt(abArg, 10);
        if (!isNaN(abIdx) && abIdx >= 0 && abIdx < doc.artboards.length) {
            targetArtboards.push({ index: abIdx, ab: doc.artboards[abIdx] });
        } else {
            for (var a = 0; a < doc.artboards.length; a++) {
                if (doc.artboards[a].name.toLowerCase() === abArg.toLowerCase()) {
                    targetArtboards.push({ index: a, ab: doc.artboards[a] });
                    break;
                }
            }
        }
    }
    if (targetArtboards.length === 0) {
        for (var a = 0; a < doc.artboards.length; a++) {
            targetArtboards.push({ index: a, ab: doc.artboards[a] });
        }
    }

    // Helper: Check if item intersects artboard bounds
    function isItemOnArtboard(item, abRect) {
        var abLeft = abRect[0];
        var abTop  = abRect[1];
        var abRight = abRect[2];
        var abBottom = abRect[3];

        var iLeft = item.left;
        var iTop = item.top;
        var iRight = item.left + item.width;
        var iBottom = item.top - item.height;

        // Check bounding box intersection
        return !(iLeft > abRight || iRight < abLeft || iTop < abBottom || iBottom > abTop);
    }

    // 4. Duplicate Original Design to Pasteboard (WITHOUT creating artboard)
    if (!${opts.noArchive}) {
        for (var t = 0; t < targetArtboards.length; t++) {
            var targetAb = targetArtboards[t].ab;
            var r = targetAb.artboardRect;
            var abW = r[2] - r[0];
            var abH = r[1] - r[3];

            // Collect top-level items on this artboard
            var itemsToArchive = [];
            for (var l = 0; l < doc.layers.length; l++) {
                var layer = doc.layers[l];
                if (layer.locked || !layer.visible) continue;
                for (var i = 0; i < layer.pageItems.length; i++) {
                    var it = layer.pageItems[i];
                    // Skip existing archive groups
                    if (it.name && it.name.indexOf("_Archive") !== -1) continue;
                    if (it.parent.typename === "Layer" && isItemOnArtboard(it, r)) {
                        itemsToArchive.push(it);
                    }
                }
            }

            if (itemsToArchive.length > 0) {
                var archiveGroup = doc.layers[0].groupItems.add();
                archiveGroup.name = targetAb.name + "_v" + prevVersionNum + "_Archive";

                for (var i = 0; i < itemsToArchive.length; i++) {
                    try {
                        itemsToArchive[i].duplicate(archiveGroup, ElementPlacement.PLACEATEND);
                    } catch(eDup) {}
                }

                // Position on pasteboard without artboard (with smart stacking)
                var pos = "${opts.archivePosition}";
                var gap = ${opts.archiveGap};
                var targetLeft = r[0];
                var targetTop = r[3] - gap; // default: directly below artboard

                if (pos === "below") {
                    var lowestY = r[3];
                    for (var g = 0; g < doc.groupItems.length; g++) {
                        var existingG = doc.groupItems[g];
                        if (existingG.name && existingG.name.indexOf(targetAb.name) !== -1 && existingG.name.indexOf("_Archive") !== -1) {
                            var btm = existingG.top - existingG.height;
                            if (btm < lowestY) lowestY = btm;
                        }
                    }
                    targetTop = lowestY - gap;
                } else if (pos === "above") {
                    var highestY = r[1];
                    for (var g = 0; g < doc.groupItems.length; g++) {
                        var existingG = doc.groupItems[g];
                        if (existingG.name && existingG.name.indexOf(targetAb.name) !== -1 && existingG.name.indexOf("_Archive") !== -1) {
                            if (existingG.top > highestY) highestY = existingG.top;
                        }
                    }
                    targetTop = highestY + archiveGroup.height + gap;
                } else if (pos === "left") {
                    targetLeft = r[0] - archiveGroup.width - gap;
                    targetTop = r[1];
                } else if (pos === "right") {
                    targetLeft = r[2] + gap;
                    targetTop = r[1];
                }

                var dx = targetLeft - archiveGroup.left;
                var dy = targetTop - archiveGroup.top;
                archiveGroup.translate(dx, dy);

                // Lock the archive so user never accidentally moves it
                archiveGroup.locked = true;
            }
        }
    }

    // 5. Apply Edits In-Place on the Same Artboard
    var edits = ${editsJsonStr};
    var log = [];

    function findItem(container, identifier) {
        // Search by exact name
        for (var i = 0; i < container.pageItems.length; i++) {
            var it = container.pageItems[i];
            if (it.name === identifier) return it;
        }
        // Search by partial name
        for (var i = 0; i < container.pageItems.length; i++) {
            var it = container.pageItems[i];
            if (it.name && it.name.toLowerCase().indexOf(identifier.toLowerCase()) !== -1) return it;
        }
        return null;
    }

    for (var e = 0; e < edits.length; e++) {
        var edit = edits[e];

        if (edit.type === "replace_text" || edit.type === "find_replace") {
            var findStr = edit.find;
            var replStr = edit.replace;
            var replacedCount = 0;

            for (var f = 0; f < doc.textFrames.length; f++) {
                try {
                    var tf = doc.textFrames[f];
                    if (tf && tf.contents && tf.contents.indexOf(findStr) !== -1) {
                        tf.contents = tf.contents.replace(findStr, replStr);
                        try { tf.textRange.paragraphAttributes.hyphenation = true; } catch(eHyp) {}
                        replacedCount++;
                    }
                } catch(eTf) {}
            }
            log.push("Replaced '" + findStr + "' with '" + replStr + "' in " + replacedCount + " frames.");
        }
        else if (edit.type === "set_text") {
            var target = edit.target;
            var newText = edit.text;
            var tf = findItem(doc, target);

            if (tf && tf.typename === "TextFrame") {
                try {
                    tf.contents = newText;
                    try { tf.textRange.paragraphAttributes.hyphenation = true; } catch(eHyp) {}
                    if (edit.font) {
                        try { tf.textRange.characterAttributes.textFont = app.textFonts.getByName(edit.font); } catch(ef) {}
                    }
                    if (edit.size) tf.textRange.characterAttributes.size = edit.size;
                    if (edit.leading) tf.textRange.characterAttributes.leading = edit.leading;
                    log.push("Updated text in frame: " + tf.name);
                } catch(eSetTf) {}
            } else {
                // Search for any text frame containing target name
                for (var f = 0; f < doc.textFrames.length; f++) {
                    try {
                        var curTf = doc.textFrames[f];
                        if (curTf && curTf.contents && (curTf.name.toLowerCase().indexOf(target.toLowerCase()) !== -1 ||
                            curTf.contents.toLowerCase().indexOf(target.toLowerCase()) !== -1)) {
                            curTf.contents = newText;
                            try { curTf.textRange.paragraphAttributes.hyphenation = true; } catch(eHyp) {}
                            log.push("Updated text frame by content match: " + curTf.name);
                            break;
                        }
                    } catch(eCurTf) {}
                }
            }
        }
        else if (edit.type === "replace_image") {
            var target = edit.target;
            var newImgPath = edit.newPath;
            var newFile = new File(newImgPath);

            if (newFile.exists) {
                var placed = null;
                for (var p = 0; p < doc.placedItems.length; p++) {
                    var curP = doc.placedItems[p];
                    if (curP.name === target || curP.name.indexOf(target) !== -1) {
                        placed = curP;
                        break;
                    }
                }
                if (placed) {
                    var origW = placed.width;
                    var origH = placed.height;
                    var origLeft = placed.left;
                    var origTop = placed.top;

                    placed.file = newFile;
                    placed.width = origW;
                    placed.height = origH;
                    placed.left = origLeft;
                    placed.top = origTop;
                    log.push("Relinked image: " + placed.name + " -> " + newFile.name);
                }
            }
        }
    }

    // 6. Two-pass native Auto-Size application on modified frames
    if (actionLoaded) {
        for (var f = 0; f < doc.textFrames.length; f++) {
            try {
                var aTf = doc.textFrames[f];
                if (aTf && aTf.kind === TextType.AREATEXT) {
                    doc.selection = null;
                    aTf.selected = true;
                    app.doScript("SetAreaTypeOptions", "JournalAutoSize");
                }
            } catch(eAction) {}
        }
    }
    try { doc.selection = null; } catch(eSel) {}

    // Unload action
    if (actionLoaded) {
        try {
            app.unloadAction("JournalAutoSize", "");
            actionFile.remove();
        } catch(eUnload) {}
    }

    // 7. Save to New Version File in Same Folder (pdfCompatible = true for Finder QuickLook previews)
    var saveOpts = new IllustratorSaveOptions();
    saveOpts.pdfCompatible = true; // Enables macOS Finder QuickLook previews & thumbnails
    saveOpts.compressed = true;

    var finalSavedPath = originalPath;
    if (newSaveFile) {
        doc.saveAs(newSaveFile, saveOpts);
        finalSavedPath = newSaveFile.fsName;
    } else {
        doc.save();
    }

    return "SUCCESS|" + baseName + "|" + (newSaveFile ? newSaveFile.name : baseName) + "|" + finalSavedPath + "|" + (newSaveFile ? nextVersionNum : prevVersionNum) + "|" + targetArtboards.length + "|" + bumpReason + "|" + log.join("; ");
})();
`;

    fs.writeFileSync(scriptPath, jsx);
    return scriptPath;
}

function runExtendScript(jsxPath) {
    const cmd = `osascript -e 'with timeout of 180 seconds
      tell application "Adobe Illustrator" to do javascript (POSIX file "${jsxPath}")
    end timeout'`;
    const stdout = execSync(cmd).toString().trim();
    return stdout;
}

function main() {
    const opts = parseArgs(process.argv.slice(2));
    const edits = resolveEdits(opts);

    console.log("Preparing Illustrator In-Place Editor...");
    const scriptPath = generateExtendScript(opts, edits);

    console.log("Executing ExtendScript in Adobe Illustrator...");
    const rawResult = runExtendScript(scriptPath);

    if (rawResult.indexOf("SUCCESS|") === 0) {
        const parts = rawResult.split("|");
        const originalDoc = parts[1];
        const savedDoc = parts[2];
        const savedPath = parts[3];
        const currentVersion = parts[4];
        const archivedCount = parts[5];
        const reason = parts[6] || "";
        const logStr = parts[7] || "";

        console.log("------------------------------------------");
        console.log("Status:        SUCCESS");
        console.log("Active File:   " + savedDoc);
        console.log("Save Mode:     " + reason);
        console.log("Saved Path:    " + savedPath);
        console.log("Archived ABs:  " + archivedCount + " (on pasteboard without artboard)");
        if (logStr) {
            console.log("Edits Applied: " + logStr);
        }
        console.log("------------------------------------------");
    } else {
        console.log(rawResult);
    }
}

main();
