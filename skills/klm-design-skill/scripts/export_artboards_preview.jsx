#target illustrator

/**
 * Universal Artboard Preview Exporter for KLM & Air France Skill
 * Captures all or selected artboards as high-resolution PNGs for QA verification.
 */

function exportArtboardPreviews(customOutPath, targetDocName) {
    var doc = null;
    if (targetDocName) {
        try { doc = app.documents.getByName(targetDocName); } catch(e) {}
    }
    if (!doc && app.documents.length > 0) {
        doc = app.activeDocument;
    }
    if (!doc) return "Error: No active document found in Illustrator.";
    
    var outFolder = customOutPath ? new Folder(customOutPath) : new Folder(Folder.temp.fsName + "/klm_previews");
    if (!outFolder.exists) outFolder.create();
    
    var opt = new ImageCaptureOptions();
    opt.antiAliasing = true;
    opt.resolution = 72; // Standard screen resolution for fast inspection
    
    var captured = [];
    for (var i = 0; i < doc.artboards.length; i++) {
        var ab = doc.artboards[i];
        var cleanName = ab.name.replace(/[^a-zA-Z0-9_-]/g, "_");
        var outFile = new File(outFolder.fsName + "/artboard_" + (i + 1) + "_" + cleanName + ".png");
        doc.imageCapture(outFile, ab.artboardRect, opt);
        captured.push(outFile.fsName);
    }
    
    return "Successfully exported " + captured.length + " artboard previews to: " + outFolder.fsName;
}

exportArtboardPreviews();
