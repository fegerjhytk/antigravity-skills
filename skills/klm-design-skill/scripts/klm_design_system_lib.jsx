#target illustrator

/**
 * KLM & Air France Universal Design System ExtendScript Library
 * Standardized for ES3 execution in Adobe Illustrator.
 * Zero-radius sharp geometry, 3-tier typography (24pt/18pt/14pt), curved header ribbons.
 */

function KLMDesignSystem() {
    // 1. Color Palette Initialization
    this.palette = {
        royalBlue: this.createRGB(8, 0, 184),    // #0800B8 - Accents, Subtitles, Badges
        darkNavy: this.createRGB(7, 28, 92),     // #071C5C - Air France Navy, Table Headers
        skyBlue: this.createRGB(0, 161, 222),    // #00A1DE - KLM Sky Blue
        headerLine: this.createRGB(10, 0, 182),  // #0A00B6 - Curved Header Rule (2pt)
        paleGray: this.createRGB(239, 241, 245), // #EFF1F5 - Card Background Fill
        headerGray: this.createRGB(232, 238, 245),// #E8EEF5 - Table Sub-header Fill
        borderGray: this.createRGB(226, 232, 240),// #E2E8F0 - 1pt Structural Borders
        white: this.createRGB(255, 255, 255),    // #FFFFFF
        black: this.createRGB(0, 0, 0),          // #000000
        mutedSlate: this.createRGB(100, 116, 139),// #64748B - Footnotes & Subtext
        statusGreen: this.createRGB(0, 166, 81), // #00A651 - Positive Checks
        statusRed: this.createRGB(229, 36, 59)   // #E5243B - Negative Crosses
    };
    
    // 2. Standard Typographic Constants
    this.fonts = {
        medium: "Montserrat-Medium",
        bold: "Montserrat-Bold",
        semiBold: "Montserrat-SemiBold",
        regular: "Montserrat-Regular"
    };
}

KLMDesignSystem.prototype.createRGB = function(r, g, b) {
    var c = new RGBColor();
    c.red = r;
    c.green = g;
    c.blue = b;
    return c;
};

/**
 * Creates sharp 90-degree rectangle (STRICT RULE: corner radius = 0).
 */
KLMDesignSystem.prototype.createSharpRect = function(layer, x, y, width, height, fillColor, strokeColor, strokeWidth) {
    var rect = layer.pathItems.rectangle(y, x, width, height);
    if (fillColor) {
        rect.filled = true;
        rect.fillColor = fillColor;
    } else {
        rect.filled = false;
    }
    if (strokeColor && strokeWidth) {
        rect.stroked = true;
        rect.strokeColor = strokeColor;
        rect.strokeWidth = strokeWidth;
    } else {
        rect.stroked = false;
    }
    return rect;
};

/**
 * Draws the signature KLM Curved Header Divider Rule (2 pt stroke).
 * Spans symmetrically from x = 52 pt to x = 1868 pt.
 */
KLMDesignSystem.prototype.createCurvedHeaderRibbon = function(layer, x0, y0) {
    var line = layer.pathItems.add();
    line.setEntirePath([
        [x0 + 52, y0 - 284],
        [x0 + 1315, y0 - 284],
        [x0 + 1410, y0 - 189],
        [x0 + 1410, y0 - 129],
        [x0 + 1421, y0 - 118],
        [x0 + 1868, y0 - 118]
    ]);
    line.pathPoints[1].rightDirection = [x0 + 1367, y0 - 284];
    line.pathPoints[2].leftDirection = [x0 + 1410, y0 - 242];
    line.pathPoints[3].rightDirection = [x0 + 1410, y0 - 123];
    line.pathPoints[4].leftDirection = [x0 + 1415, y0 - 118];
    line.stroked = true;
    line.strokeWidth = 2;
    line.strokeColor = this.palette.headerLine;
    line.filled = false;
    return line;
};

/**
 * Standard Header System: Title (50pt) and Royal Blue Category Subtitle (32.23pt).
 */
KLMDesignSystem.prototype.createSlideHeader = function(layer, titleText, subText, x0, y0, fontSize) {
    var fSize = fontSize || 50;
    
    // Slide Title
    var tFrame = layer.textFrames.add();
    tFrame.contents = titleText;
    tFrame.left = x0 + 49;
    tFrame.top = y0 - 137;
    var tRange = tFrame.textRange;
    tRange.characterAttributes.size = fSize;
    try { tRange.characterAttributes.textFont = app.textFonts.getByName(this.fonts.medium); } catch(e) {}
    tRange.characterAttributes.fillColor = this.palette.black;
    
    // Category Subtitle
    if (subText) {
        var sFrame = layer.textFrames.add();
        sFrame.contents = subText;
        sFrame.left = x0 + 49;
        sFrame.top = y0 - 202; // Exact 65pt baseline gap
        var sRange = sFrame.textRange;
        sRange.characterAttributes.size = 32.23;
        try { sRange.characterAttributes.textFont = app.textFonts.getByName(this.fonts.medium); } catch(e) {}
        sRange.characterAttributes.fillColor = this.palette.royalBlue;
    }
    
    // Curved Divider Rule
    this.createCurvedHeaderRibbon(layer, x0, y0);
};

/**
 * Typographic Tier 1: 24 pt (Lead statements, primary scores, formula totals, page numbers).
 */
KLMDesignSystem.prototype.addTier1Text = function(layer, text, x, y, width, isBold, color) {
    var tf = layer.textFrames.add();
    tf.contents = text;
    tf.left = x;
    tf.top = y;
    if (width) {
        tf.convertAreaObject = true;
        tf.width = width;
    }
    var tr = tf.textRange;
    tr.characterAttributes.size = 24;
    var fontName = isBold ? this.fonts.bold : this.fonts.medium;
    try { tr.characterAttributes.textFont = app.textFonts.getByName(fontName); } catch(e) {}
    tr.characterAttributes.fillColor = color || this.palette.black;
    return tf;
};

/**
 * Typographic Tier 2: 18 pt (Card headers, table column headers, section titles, row labels).
 */
KLMDesignSystem.prototype.addTier2Text = function(layer, text, x, y, width, isBold, color) {
    var tf = layer.textFrames.add();
    tf.contents = text;
    tf.left = x;
    tf.top = y;
    if (width) {
        tf.convertAreaObject = true;
        tf.width = width;
    }
    var tr = tf.textRange;
    tr.characterAttributes.size = 18;
    var fontName = isBold ? this.fonts.bold : this.fonts.semiBold;
    try { tr.characterAttributes.textFont = app.textFonts.getByName(fontName); } catch(e) {}
    tr.characterAttributes.fillColor = color || this.palette.darkNavy;
    return tf;
};

/**
 * Typographic Tier 3: 14 pt (Body text, bullet items, formula sub-labels, footnotes).
 */
KLMDesignSystem.prototype.addTier3Text = function(layer, text, x, y, width, color) {
    var tf = layer.textFrames.add();
    tf.contents = text;
    tf.left = x;
    tf.top = y;
    if (width) {
        tf.convertAreaObject = true;
        tf.width = width;
    }
    var tr = tf.textRange;
    tr.characterAttributes.size = 14;
    try { tr.characterAttributes.textFont = app.textFonts.getByName(this.fonts.medium); } catch(e) {}
    tr.characterAttributes.fillColor = color || this.palette.black;
    return tf;
};

/**
 * Sharp Square Badge (Zero radius).
 */
KLMDesignSystem.prototype.createSharpBadge = function(layer, x, y, size, text, bgColor, textColor) {
    var group = layer.groupItems.add();
    this.createSharpRect(group, x, y, size, size, bgColor || this.palette.royalBlue, null, 0);
    
    var tf = group.textFrames.add();
    tf.contents = text;
    tf.left = x + (size * 0.28);
    tf.top = y - (size * 0.22);
    var tr = tf.textRange;
    tr.characterAttributes.size = size > 30 ? 18 : 14;
    try { tr.characterAttributes.textFont = app.textFonts.getByName(this.fonts.bold); } catch(e) {}
    tr.characterAttributes.fillColor = textColor || this.palette.white;
    return group;
};

/**
 * Sharp Photo Frame Mask (Zero radius clipping mask).
 */
KLMDesignSystem.prototype.clipSharpPhoto = function(layer, placedItem, x, y, width, height) {
    var grp = layer.groupItems.add();
    var mask = grp.pathItems.rectangle(y, x, width, height);
    mask.clipping = true;
    placedItem.moveToBeginning(grp);
    mask.move(grp, ElementPlacement.PLACEATBEGINNING);
    grp.clipped = true;
    return grp;
};
