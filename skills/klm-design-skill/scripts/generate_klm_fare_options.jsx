#target illustrator
app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

var doc = app.activeDocument;

// Colors
var colRoyalBlue = new RGBColor(); colRoyalBlue.red = 8; colRoyalBlue.green = 0; colRoyalBlue.blue = 185;
var colWhite = new RGBColor(); colWhite.red = 246; colWhite.green = 249; colWhite.blue = 252;
var colBlack = new RGBColor(); colBlack.red = 0; colBlack.green = 0; colBlack.blue = 0;
var colDarkNavy = new RGBColor(); colDarkNavy.red = 10; colDarkNavy.green = 17; colDarkNavy.blue = 40;
var colMutedGrey = new RGBColor(); colMutedGrey.red = 100; colMutedGrey.green = 116; colMutedGrey.blue = 139;

// Target layer
var targetLayer = doc.layers[0]; // "Version 2 - KLM Modern Design System"

// Find Artboard 7 (finalized Slide 1)
var ab1 = null;
for (var a = 0; a < doc.artboards.length; a++) {
    if (doc.artboards[a].name.indexOf("V2_LaPremiere_LH_KLM") !== -1 || doc.artboards[a].name === "Slide 1") {
        ab1 = doc.artboards[a];
        break;
    }
}
if (!ab1) ab1 = doc.artboards[7];
var r1 = ab1.artboardRect;

// Find master elements on AB1
var masterCurve = null;
var masterLogo = null;

for (var j = 0; j < doc.pathItems.length; j++) {
    var p = doc.pathItems[j];
    var cx = p.left + p.width / 2;
    var cy = p.top - p.height / 2;
    if (cx >= r1[0] && cx <= r1[2] && cy <= r1[1] && cy >= r1[3]) {
        if (p.stroked && p.strokeWidth === 2 && p.width > 1500) {
            masterCurve = p;
            break;
        }
    }
}

for (var g = 0; g < doc.groupItems.length; g++) {
    var grp = doc.groupItems[g];
    var cx = grp.left + grp.width / 2;
    var cy = grp.top - grp.height / 2;
    if (cx >= r1[0] && cx <= r1[2] && cy <= r1[1] && cy >= r1[3]) {
        if (grp.width > 300 && grp.width < 400 && grp.height > 40 && grp.height < 60) {
            masterLogo = grp;
            break;
        }
    }
}

function drawCheckmark(layer, x, y, size, col) {
    var rawPts = [
        [86.1, 15.8], [34.9, 64.2], [10.3, 39.0], [1.8, 47.1],
        [34.5, 80.7], [43.1, 72.7], [94.2, 24.2]
    ];
    var pathPts = [];
    for (var i = 0; i < rawPts.length; i++) {
        pathPts.push([x + (rawPts[i][0] / 96.0) * size, y - (rawPts[i][1] / 96.0) * size]);
    }
    var path = layer.pathItems.add();
    path.setEntirePath(pathPts);
    path.closed = true;
    path.fillColor = col;
    path.filled = true;
    path.stroked = false;
    return path;
}

function drawCross(layer, x, y, size, col) {
    var rawPts = [
        [83.4, 21.1], [74.9, 12.6], [48.0, 39.5], [21.1, 12.6],
        [12.6, 21.1], [39.5, 48.0], [12.6, 74.9], [21.1, 83.4],
        [48.0, 56.5], [74.9, 83.4], [83.4, 74.9], [56.5, 48.0]
    ];
    var pathPts = [];
    for (var i = 0; i < rawPts.length; i++) {
        pathPts.push([x + (rawPts[i][0] / 96.0) * size, y - (rawPts[i][1] / 96.0) * size]);
    }
    var path = layer.pathItems.add();
    path.setEntirePath(pathPts);
    path.closed = true;
    path.fillColor = col;
    path.filled = true;
    path.stroked = false;
    return path;
}

function getOrCreateArtboard(name, rect) {
    for (var a = 0; a < doc.artboards.length; a++) {
        if (doc.artboards[a].name === name) {
            return { ab: doc.artboards[a], index: a };
        }
    }
    var newAb = doc.artboards.add(rect);
    newAb.name = name;
    return { ab: newAb, index: doc.artboards.length - 1 };
}

function clearArtboardItems(r) {
    for (var j = doc.pageItems.length - 1; j >= 0; j--) {
        var it = doc.pageItems[j];
        var cx = it.left + it.width / 2;
        var cy = it.top - it.height / 2;
        if (cx >= r[0] && cx <= r[2] && cy <= r[1] && cy >= r[3]) {
            it.remove();
        }
    }
}

// -------------------------------------------------------------
// BUILD STANDARD 3-CARD SLIDE (Slides 2, 3, 4)
// -------------------------------------------------------------
function buildThreeCardSlide(abName, rect, slideData) {
    var abObj = getOrCreateArtboard(abName, rect);
    var r = abObj.ab.artboardRect;
    clearArtboardItems(r);
    
    // Header divider curve
    if (masterCurve) {
        var c = masterCurve.duplicate(targetLayer, ElementPlacement.PLACEATBEGINNING);
        c.left = r[0] + 52;
        c.top = r[1] - 117;
    }
    // Logo group
    if (masterLogo) {
        var l = masterLogo.duplicate(targetLayer, ElementPlacement.PLACEATBEGINNING);
        l.left = r[0] + 1516;
        l.top = r[1] - 43;
    }
    
    // Title & Subtitle
    var tfTitle = targetLayer.textFrames.add();
    tfTitle.contents = slideData.title;
    tfTitle.left = r[0] + 49;
    tfTitle.top = r[1] - 134;
    var caT = tfTitle.textRange.characterAttributes;
    try { caT.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
    caT.size = 50;
    caT.fillColor = colBlack;
    
    var tfSub = targetLayer.textFrames.add();
    tfSub.contents = slideData.subtitle;
    tfSub.left = r[0] + 49;
    tfSub.top = r[1] - 207;
    var caS = tfSub.textRange.characterAttributes;
    try { caS.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
    caS.size = 32;
    caS.fillColor = colRoyalBlue;
    
    // Footer
    var footLabel = targetLayer.textFrames.add();
    footLabel.contents = "FARE OPTIONS";
    footLabel.left = r[0] + 56;
    footLabel.top = r[1] - 1021;
    var caFL = footLabel.textRange.characterAttributes;
    try { caFL.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
    caFL.size = 22;
    caFL.fillColor = colDarkNavy;

    var footDisc = targetLayer.textFrames.add();
    footDisc.contents = "* The combined weight of your hand baggage and small bag must not exceed 12 kg in Economy and Premium Comfort, and 18 kg in Business and La Premi\u00E8re, on Air France and KLM flights.";
    footDisc.left = r[0] + 514;
    footDisc.top = r[1] - 1028;
    var caFD = footDisc.textRange.characterAttributes;
    try { caFD.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
    caFD.size = 11;
    caFD.fillColor = colMutedGrey;

    var footPage = targetLayer.textFrames.add();
    footPage.contents = slideData.pageNum;
    footPage.left = r[0] + 1845;
    footPage.top = r[1] - 1021;
    var caFP = footPage.textRange.characterAttributes;
    try { caFP.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
    caFP.size = 22;
    caFP.fillColor = colDarkNavy;
    
    // Cards
    for (var t = 0; t < slideData.tiers.length; t++) {
        var td = slideData.tiers[t];
        var cLeft = r[0] + td.left;
        
        // Background card
        var bgCard = targetLayer.pathItems.rectangle(r[1] - 325, cLeft, 433, 664);
        bgCard.fillColor = colWhite;
        bgCard.filled = true;
        bgCard.stroked = false;
        
        // Bottom blue flexibility card
        var blueCard = targetLayer.pathItems.rectangle(r[1] - 798, cLeft, 433, 192);
        blueCard.fillColor = colRoyalBlue;
        blueCard.filled = true;
        blueCard.stroked = false;
        
        // Tier title
        var tierTF = targetLayer.textFrames.add();
        tierTF.contents = td.name;
        tierTF.left = cLeft + 45;
        tierTF.top = r[1] - 360;
        var caTier = tierTF.textRange.characterAttributes;
        try { caTier.textFont = app.textFonts.getByName("Montserrat-Bold"); } catch(e) {}
        caTier.size = 24;
        caTier.fillColor = colRoyalBlue;
        
        // Features
        var curY = 429;
        for (var f = 0; f < td.features.length; f++) {
            var feat = td.features[f];
            var tfFeat = targetLayer.textFrames.add();
            tfFeat.contents = feat.text;
            tfFeat.left = cLeft + 81;
            tfFeat.top = r[1] - curY;
            var caF = tfFeat.textRange.characterAttributes;
            try { caF.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
            caF.size = 17;
            caF.fillColor = colRoyalBlue;
            
            if (feat.inc) {
                drawCheckmark(targetLayer, cLeft + 45, r[1] - (curY + 4), 21, colRoyalBlue);
            } else {
                drawCross(targetLayer, cLeft + 47, r[1] - (curY + 4), 16, colRoyalBlue);
            }
            
            if (feat.text.indexOf("\r") !== -1 || feat.text.indexOf("\n") !== -1) {
                curY += 65;
            } else {
                curY += 50;
            }
        }
        
        // Flexibility
        var curFlexY = 828;
        for (var fl = 0; fl < td.flex.length; fl++) {
            var flexItem = td.flex[fl];
            var tfFlex = targetLayer.textFrames.add();
            tfFlex.contents = flexItem.text;
            tfFlex.left = cLeft + 81;
            tfFlex.top = r[1] - curFlexY;
            var caFl = tfFlex.textRange.characterAttributes;
            try { caFl.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
            caFl.size = 17;
            caFl.fillColor = colWhite;
            
            if (flexItem.inc) {
                drawCheckmark(targetLayer, cLeft + 45, r[1] - (curFlexY + 4), 21, colWhite);
            } else {
                drawCross(targetLayer, cLeft + 47, r[1] - (curFlexY + 4), 16, colWhite);
            }
            
            if (flexItem.text.indexOf("\r") !== -1 || flexItem.text.indexOf("\n") !== -1) {
                curFlexY += 68;
            } else {
                curFlexY += 50;
            }
        }
    }
    
    // Photo in Column 4
    var pFile = new File("/Users/designdrop/Desktop/KLM/assets/" + slideData.photo);
    if (pFile.exists) {
        var pGroup = targetLayer.groupItems.add();
        var mask = pGroup.pathItems.rectangle(r[1] - 325, r[0] + 1435, 433, 664);
        mask.clipping = true;
        
        var placed = pGroup.placedItems.add();
        placed.file = pFile;
        var origH = placed.height;
        var scaleRatio = 664.0 / origH;
        placed.height = 664;
        placed.width = placed.width * scaleRatio;
        var photoX = r[0] + 1435 - (placed.width - 433) / 2;
        placed.position = [photoX, r[1] - 325];
        placed.embed();
        
        mask.move(pGroup, ElementPlacement.PLACEATBEGINNING);
        pGroup.clipped = true;
    }
    
    return abObj.index;
}

// -------------------------------------------------------------
// BUILD SLIDE 2 DATA
// -------------------------------------------------------------
var slide2Data = {
    title: "BUSINESS CLASS FARE OPTIONS",
    subtitle: "LONG-HAUL",
    pageNum: "02",
    photo: "photo_slide2_business_longhaul.jpg",
    tiers: [
        {
            name: "LIGHT",
            left: 56,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "2 hand baggage items\r(55x35x25 cm)*", inc: true },
                { text: "1 checked bag (32 kg)", inc: true },
                { text: "Free standard seat selection\rat check-in", inc: true },
                { text: "No lounge access included", inc: false },
                { text: "SkyPriority benefits", inc: true }
            ],
            flex: [
                { text: "Changeable (EUR 500 fee +\rfare difference)", inc: true },
                { text: "Non-refundable", inc: false }
            ]
        },
        {
            name: "STANDARD",
            left: 516,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "2 hand baggage items\r(55x35x25 cm)*", inc: true },
                { text: "2 checked bags (32 kg each)", inc: true },
                { text: "Free standard seat selection\rat check-in", inc: true },
                { text: "Lounge access", inc: true },
                { text: "SkyPriority benefits", inc: true }
            ],
            flex: [
                { text: "Changeable (EUR 300 fee +\rpay fare difference)", inc: true },
                { text: "Non-refundable", inc: false }
            ]
        },
        {
            name: "FLEX",
            left: 975,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "2 hand baggage items\r(55x35x25 cm)*", inc: true },
                { text: "2 checked bag (32 kg each)", inc: true },
                { text: "Free standard seat selection\rat check-in", inc: true },
                { text: "Lounge access", inc: true },
                { text: "SkyPriority benefits", inc: true }
            ],
            flex: [
                { text: "Changeable (pay fare\rdifference)", inc: true },
                { text: "Refundable if cancelled\rbefore the first flight", inc: true }
            ]
        }
    ]
};

// -------------------------------------------------------------
// BUILD SLIDE 3 DATA
// -------------------------------------------------------------
var slide3Data = {
    title: "PREMIUM (COMFORT) FARE OPTIONS",
    subtitle: "LONG-HAUL",
    pageNum: "03",
    photo: "photo_slide3_premium_longhaul.jpg",
    tiers: [
        {
            name: "LIGHT",
            left: 56,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "1 hand baggage item\r(55x35x25 cm)*", inc: true },
                { text: "Free standard seat selection\rat check-in", inc: true },
                { text: "SkyPriority benefits", inc: true }
            ],
            flex: [
                { text: "Changeable (EUR 400 fee +\rfare difference)", inc: true },
                { text: "Non-refundable", inc: false }
            ]
        },
        {
            name: "STANDARD",
            left: 516,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "2 hand baggage items\r(55x35x25 cm)*", inc: true },
                { text: "2 checked bag (23 kg each)", inc: true },
                { text: "Free seat selection at\rcheck-in", inc: true },
                { text: "SkyPriority benefits", inc: true }
            ],
            flex: [
                { text: "Changeable (EUR 250 fee +\rpay fare difference)", inc: true },
                { text: "Non-refundable", inc: false }
            ]
        },
        {
            name: "FLEX",
            left: 975,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "2 hand baggage items\r(55x35x25 cm)*", inc: true },
                { text: "2 checked bag (23 kg each)", inc: true },
                { text: "Free seat selection", inc: true },
                { text: "SkyPriority benefits", inc: true },
                { text: "SkyPriority benefits", inc: true }
            ],
            flex: [
                { text: "Changeable (pay fare\rdifference)", inc: true },
                { text: "Refundable if cancelled\rbefore the first flight", inc: true }
            ]
        }
    ]
};

// -------------------------------------------------------------
// BUILD SLIDE 4 DATA
// -------------------------------------------------------------
var slide4Data = {
    title: "ECONOMY CLASS FARE OPTIONS",
    subtitle: "LONG-HAUL",
    pageNum: "04",
    photo: "photo_slide4_economy_longhaul.jpg",
    tiers: [
        {
            name: "LIGHT",
            left: 56,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "1 hand baggage item\r(55x35x25 cm)*", inc: true }
            ],
            flex: [
                { text: "Changeable (EUR 300 fee +\rfare difference)", inc: true },
                { text: "Non-refundable", inc: false }
            ]
        },
        {
            name: "STANDARD",
            left: 516,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "1 hand baggage item\r(55x35x25 cm)*", inc: true },
                { text: "1 checked bag (23 kg)", inc: true },
                { text: "Free standard seat selection\rat check-in", inc: true }
            ],
            flex: [
                { text: "Changeable (pay fare\rdifference)", inc: true },
                { text: "Non-refundable", inc: false }
            ]
        },
        {
            name: "FLEX",
            left: 975,
            features: [
                { text: "1 small bag (40x30x15 cm)", inc: true },
                { text: "1 hand baggage item\r(55x35x25 cm)*", inc: true },
                { text: "1 checked bag (23 kg)", inc: true },
                { text: "Free standard seat selection\rat check-in", inc: true }
            ],
            flex: [
                { text: "Changeable (pay fare\rdifference)", inc: true },
                { text: "Refundable if cancelled\rbefore the first flight", inc: true }
            ]
        }
    ]
};

// Create Slides 2, 3, 4
var idx2 = buildThreeCardSlide("Slide 2", [567, 5324, 2487, 4244], slide2Data);
var idx3 = buildThreeCardSlide("Slide 3", [2673, 5324, 4593, 4244], slide3Data);
var idx4 = buildThreeCardSlide("Slide 4", [4779, 5324, 6699, 4244], slide4Data);

// -------------------------------------------------------------
// UPDATE SLIDE 5 (Artboard 8: 2-Card Layout + Hero Photo)
// -------------------------------------------------------------
var ab5 = null;
var ab5Idx = -1;
for (var a = 0; a < doc.artboards.length; a++) {
    if (doc.artboards[a].name === "Slide 5") {
        ab5 = doc.artboards[a];
        ab5Idx = a;
        break;
    }
}
if (!ab5) ab5 = doc.artboards[8];
var r5 = ab5.artboardRect;
clearArtboardItems(r5);

// Header curve & logo
if (masterCurve) {
    var c5 = masterCurve.duplicate(targetLayer, ElementPlacement.PLACEATBEGINNING);
    c5.left = r5[0] + 52;
    c5.top = r5[1] - 117;
}
if (masterLogo) {
    var l5 = masterLogo.duplicate(targetLayer, ElementPlacement.PLACEATBEGINNING);
    l5.left = r5[0] + 1516;
    l5.top = r5[1] - 43;
}

// Title & Subtitle
var title5 = targetLayer.textFrames.add();
title5.contents = "BUSINESS CLASS FARE OPTIONS";
title5.left = r5[0] + 49;
title5.top = r5[1] - 134;
var caT5 = title5.textRange.characterAttributes;
try { caT5.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
caT5.size = 50;
caT5.fillColor = colBlack;

var sub5 = targetLayer.textFrames.add();
sub5.contents = "SHORT- AND MEDIUM-HAUL";
sub5.left = r5[0] + 49;
sub5.top = r5[1] - 207;
var caS5 = sub5.textRange.characterAttributes;
try { caS5.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
caS5.size = 32;
caS5.fillColor = colRoyalBlue;

// Footer
var footLabel5 = targetLayer.textFrames.add();
footLabel5.contents = "FARE OPTIONS";
footLabel5.left = r5[0] + 56;
footLabel5.top = r5[1] - 1021;
var caFL5 = footLabel5.textRange.characterAttributes;
try { caFL5.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
caFL5.size = 22;
caFL5.fillColor = colDarkNavy;

var footDisc5 = targetLayer.textFrames.add();
footDisc5.contents = "* The combined weight of your hand baggage and small bag must not exceed 12 kg in Economy and Premium Comfort, and 18 kg in Business and La Premi\u00E8re, on Air France and KLM flights.";
footDisc5.left = r5[0] + 514;
footDisc5.top = r5[1] - 1028;
var caFD5 = footDisc5.textRange.characterAttributes;
try { caFD5.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
caFD5.size = 11;
caFD5.fillColor = colMutedGrey;

var footPage5 = targetLayer.textFrames.add();
footPage5.contents = "05";
footPage5.left = r5[0] + 1845;
footPage5.top = r5[1] - 1021;
var caFP5 = footPage5.textRange.characterAttributes;
try { caFP5.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
caFP5.size = 22;
caFP5.fillColor = colDarkNavy;

// Slide 5 Tiers (STANDARD, FLEX)
var slide5Tiers = [
    {
        name: "STANDARD",
        left: 56,
        features: [
            { text: "1 small bag (40x30x15 cm)", inc: true },
            { text: "1 hand baggage item\r(55x35x25 cm)*", inc: true },
            { text: "2 checked bags (32 kg each)", inc: true },
            { text: "Free standard seat selection", inc: true },
            { text: "Lounge access", inc: true },
            { text: "SkyPriority benefits", inc: true }
        ],
        flex: [
            { text: "Changeable (EUR 100 fee +\rpay fare difference)", inc: true },
            { text: "Non-refundable", inc: false }
        ]
    },
    {
        name: "FLEX",
        left: 516,
        features: [
            { text: "1 small bag (40x30x15 cm)", inc: true },
            { text: "2 hand baggage items\r(55x35x25 cm)*", inc: true },
            { text: "2 checked bags (32 kg each)", inc: true },
            { text: "Free standard seat selection", inc: true },
            { text: "Lounge access", inc: true },
            { text: "SkyPriority benefits", inc: true }
        ],
        flex: [
            { text: "Changeable (pay fare\rdifference)", inc: true },
            { text: "Refundable if cancelled\rbefore the first flight", inc: true }
        ]
    }
];

for (var t5 = 0; t5 < slide5Tiers.length; t5++) {
    var td5 = slide5Tiers[t5];
    var cLeft5 = r5[0] + td5.left;
    
    var bgCard5 = targetLayer.pathItems.rectangle(r5[1] - 325, cLeft5, 433, 664);
    bgCard5.fillColor = colWhite;
    bgCard5.filled = true;
    bgCard5.stroked = false;
    
    var blueCard5 = targetLayer.pathItems.rectangle(r5[1] - 798, cLeft5, 433, 192);
    blueCard5.fillColor = colRoyalBlue;
    blueCard5.filled = true;
    blueCard5.stroked = false;
    
    var tierTF5 = targetLayer.textFrames.add();
    tierTF5.contents = td5.name;
    tierTF5.left = cLeft5 + 45;
    tierTF5.top = r5[1] - 360;
    var caTier5 = tierTF5.textRange.characterAttributes;
    try { caTier5.textFont = app.textFonts.getByName("Montserrat-Bold"); } catch(e) {}
    caTier5.size = 24;
    caTier5.fillColor = colRoyalBlue;
    
    var curY5 = 429;
    for (var f5 = 0; f5 < td5.features.length; f5++) {
        var feat5 = td5.features[f5];
        var tfFeat5 = targetLayer.textFrames.add();
        tfFeat5.contents = feat5.text;
        tfFeat5.left = cLeft5 + 81;
        tfFeat5.top = r5[1] - curY5;
        var caF5 = tfFeat5.textRange.characterAttributes;
        try { caF5.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
        caF5.size = 17;
        caF5.fillColor = colRoyalBlue;
        
        if (feat5.inc) {
            drawCheckmark(targetLayer, cLeft5 + 45, r5[1] - (curY5 + 4), 21, colRoyalBlue);
        } else {
            drawCross(targetLayer, cLeft5 + 47, r5[1] - (curY5 + 4), 16, colRoyalBlue);
        }
        
        if (feat5.text.indexOf("\r") !== -1 || feat5.text.indexOf("\n") !== -1) {
            curY5 += 65;
        } else {
            curY5 += 50;
        }
    }
    
    var curFlexY5 = 828;
    for (var fl5 = 0; fl5 < td5.flex.length; fl5++) {
        var flexItem5 = td5.flex[fl5];
        var tfFlex5 = targetLayer.textFrames.add();
        tfFlex5.contents = flexItem5.text;
        tfFlex5.left = cLeft5 + 81;
        tfFlex5.top = r5[1] - curFlexY5;
        var caFl5 = tfFlex5.textRange.characterAttributes;
        try { caFl5.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
        caFl5.size = 17;
        caFl5.fillColor = colWhite;
        
        if (flexItem5.inc) {
            drawCheckmark(targetLayer, cLeft5 + 45, r5[1] - (curFlexY5 + 4), 21, colWhite);
        } else {
            drawCross(targetLayer, cLeft5 + 47, r5[1] - (curFlexY5 + 4), 16, colWhite);
        }
        
        if (flexItem5.text.indexOf("\r") !== -1 || flexItem5.text.indexOf("\n") !== -1) {
            curFlexY5 += 68;
        } else {
            curFlexY5 += 50;
        }
    }
}

// Slide 5 Hero Photo (x=968, y=319, w=902, h=676)
var pFile5 = new File("/Users/designdrop/Desktop/KLM/assets/photo_slide5_business_shorthaul.jpg");
if (pFile5.exists) {
    var pGroup5 = targetLayer.groupItems.add();
    var mask5 = pGroup5.pathItems.rectangle(r5[1] - 319, r5[0] + 968, 902, 676);
    mask5.clipping = true;
    
    var placed5 = pGroup5.placedItems.add();
    placed5.file = pFile5;
    var origH5 = placed5.height;
    var scaleRatio5 = 676.0 / origH5;
    placed5.height = 676;
    placed5.width = placed5.width * scaleRatio5;
    var photoX5 = r5[0] + 968 - (placed5.width - 902) / 2;
    placed5.position = [photoX5, r5[1] - 319];
    placed5.embed();
    
    mask5.move(pGroup5, ElementPlacement.PLACEATBEGINNING);
    pGroup5.clipped = true;
}

// -------------------------------------------------------------
// UPDATE SLIDE 6 (Artboard 9: 4 Cards of w=342 + 5th Photo Frame)
// -------------------------------------------------------------
var ab6 = null;
var ab6Idx = -1;
for (var a = 0; a < doc.artboards.length; a++) {
    if (doc.artboards[a].name === "Slide 5 copy" || doc.artboards[a].name === "Slide 6") {
        ab6 = doc.artboards[a];
        ab6.name = "Slide 6";
        ab6Idx = a;
        break;
    }
}
if (!ab6) {
    ab6 = doc.artboards.add([567, 3129, 2487, 2049]);
    ab6.name = "Slide 6";
    ab6Idx = doc.artboards.length - 1;
}
var r6 = ab6.artboardRect;
clearArtboardItems(r6);

// Header curve & logo
if (masterCurve) {
    var c6 = masterCurve.duplicate(targetLayer, ElementPlacement.PLACEATBEGINNING);
    c6.left = r6[0] + 52;
    c6.top = r6[1] - 117;
}
if (masterLogo) {
    var l6 = masterLogo.duplicate(targetLayer, ElementPlacement.PLACEATBEGINNING);
    l6.left = r6[0] + 1516;
    l6.top = r6[1] - 43;
}

// Title & Subtitle
var title6 = targetLayer.textFrames.add();
title6.contents = "ECONOMY CLASS FARE OPTIONS";
title6.left = r6[0] + 49;
title6.top = r6[1] - 134;
var caT6 = title6.textRange.characterAttributes;
try { caT6.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
caT6.size = 50;
caT6.fillColor = colBlack;

var sub6 = targetLayer.textFrames.add();
sub6.contents = "SHORT- AND MEDIUM-HAUL";
sub6.left = r6[0] + 49;
sub6.top = r6[1] - 207;
var caS6 = sub6.textRange.characterAttributes;
try { caS6.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
caS6.size = 32;
caS6.fillColor = colRoyalBlue;

// Footer
var footLabel6 = targetLayer.textFrames.add();
footLabel6.contents = "FARE OPTIONS";
footLabel6.left = r6[0] + 56;
footLabel6.top = r6[1] - 1021;
var caFL6 = footLabel6.textRange.characterAttributes;
try { caFL6.textFont = app.textFonts.getByName("Montserrat-Medium"); } catch(e) {}
caFL6.size = 22;
caFL6.fillColor = colDarkNavy;

var footDisc6 = targetLayer.textFrames.add();
footDisc6.contents = "* The combined weight of your hand baggage and small bag must not exceed 12 kg in Economy and Premium Comfort, and 18 kg in Business and La Premi\u00E8re, on Air France and KLM flights.";
footDisc6.left = r6[0] + 514;
footDisc6.top = r6[1] - 1028;
var caFD6 = footDisc6.textRange.characterAttributes;
try { caFD6.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
caFD6.size = 11;
caFD6.fillColor = colMutedGrey;

var footPage6 = targetLayer.textFrames.add();
footPage6.contents = "06";
footPage6.left = r6[0] + 1845;
footPage6.top = r6[1] - 1021;
var caFP6 = footPage6.textRange.characterAttributes;
try { caFP6.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
caFP6.size = 22;
caFP6.fillColor = colDarkNavy;

// Slide 6 Tiers (BASIC, LIGHT, STANDARD, FLEX)
var slide6Tiers = [
    {
        name: "BASIC",
        left: 56,
        features: [
            { text: "1 small bag (40x30x15 cm)", inc: true },
            { text: "No hand baggage\rincluded", inc: false }
        ],
        flex: [
            { text: "Unchangeable", inc: false },
            { text: "Non-refundable", inc: false }
        ]
    },
    {
        name: "LIGHT",
        left: 424,
        features: [
            { text: "1 small bag (40x30x15 cm)", inc: true },
            { text: "1 hand baggage item\r(55x35x25 cm)*", inc: true }
        ],
        flex: [
            { text: "Changeable (EUR 70 fee +\rfare difference)", inc: true },
            { text: "Non-refundable", inc: false }
        ]
    },
    {
        name: "STANDARD",
        left: 792,
        features: [
            { text: "1 small bag (40x30x15 cm)", inc: true },
            { text: "1 hand baggage item\r(55x35x25 cm)*", inc: true },
            { text: "1 checked bag (23 kg)", inc: true },
            { text: "Free standard seat selection\rat check-in", inc: true }
        ],
        flex: [
            { text: "Changeable (pay fare\rdifference)", inc: true },
            { text: "Non-refundable", inc: false }
        ]
    },
    {
        name: "FLEX",
        left: 1159,
        features: [
            { text: "1 small bag (40x30x15 cm)", inc: true },
            { text: "1 hand baggage item\r(55x35x25 cm)*", inc: true },
            { text: "1 checked bag (23 kg)", inc: true },
            { text: "Free standard seat selection", inc: true },
            { text: "SkyPriority benefits", inc: true }
        ],
        flex: [
            { text: "Changeable (pay fare\rdifference)", inc: true },
            { text: "Refundable if cancelled\rbefore the first flight", inc: true }
        ]
    }
];

for (var t6 = 0; t6 < slide6Tiers.length; t6++) {
    var td6 = slide6Tiers[t6];
    var cLeft6 = r6[0] + td6.left;
    
    // Background card (width 342, height 664)
    var bgCard6 = targetLayer.pathItems.rectangle(r6[1] - 325, cLeft6, 342, 664);
    bgCard6.fillColor = colWhite;
    bgCard6.filled = true;
    bgCard6.stroked = false;
    
    // Bottom blue flexibility card (width 342, height 192)
    var blueCard6 = targetLayer.pathItems.rectangle(r6[1] - 798, cLeft6, 342, 192);
    blueCard6.fillColor = colRoyalBlue;
    blueCard6.filled = true;
    blueCard6.stroked = false;
    
    // Tier title
    var tierTF6 = targetLayer.textFrames.add();
    tierTF6.contents = td6.name;
    tierTF6.left = cLeft6 + 32;
    tierTF6.top = r6[1] - 360;
    var caTier6 = tierTF6.textRange.characterAttributes;
    try { caTier6.textFont = app.textFonts.getByName("Montserrat-Bold"); } catch(e) {}
    caTier6.size = 24;
    caTier6.fillColor = colRoyalBlue;
    
    // Features
    var curY6 = 429;
    for (var f6 = 0; f6 < td6.features.length; f6++) {
        var feat6 = td6.features[f6];
        var tfFeat6 = targetLayer.textFrames.add();
        tfFeat6.contents = feat6.text;
        tfFeat6.left = cLeft6 + 68;
        tfFeat6.top = r6[1] - curY6;
        var caF6 = tfFeat6.textRange.characterAttributes;
        try { caF6.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
        caF6.size = 17;
        caF6.fillColor = colRoyalBlue;
        
        if (feat6.inc) {
            drawCheckmark(targetLayer, cLeft6 + 32, r6[1] - (curY6 + 4), 21, colRoyalBlue);
        } else {
            drawCross(targetLayer, cLeft6 + 34, r6[1] - (curY6 + 4), 16, colRoyalBlue);
        }
        
        if (feat6.text.indexOf("\r") !== -1 || feat6.text.indexOf("\n") !== -1) {
            curY6 += 65;
        } else {
            curY6 += 50;
        }
    }
    
    // Flexibility
    var curFlexY6 = 828;
    for (var fl6 = 0; fl6 < td6.flex.length; fl6++) {
        var flexItem6 = td6.flex[fl6];
        var tfFlex6 = targetLayer.textFrames.add();
        tfFlex6.contents = flexItem6.text;
        tfFlex6.left = cLeft6 + 68;
        tfFlex6.top = r6[1] - curFlexY6;
        var caFl6 = tfFlex6.textRange.characterAttributes;
        try { caFl6.textFont = app.textFonts.getByName("Montserrat-Regular"); } catch(e) {}
        caFl6.size = 17;
        caFl6.fillColor = colWhite;
        
        if (flexItem6.inc) {
            drawCheckmark(targetLayer, cLeft6 + 32, r6[1] - (curFlexY6 + 4), 21, colWhite);
        } else {
            drawCross(targetLayer, cLeft6 + 34, r6[1] - (curFlexY6 + 4), 16, colWhite);
        }
        
        if (flexItem6.text.indexOf("\r") !== -1 || flexItem6.text.indexOf("\n") !== -1) {
            curFlexY6 += 68;
        } else {
            curFlexY6 += 50;
        }
    }
}

// Slide 6 Photo (Column 5: x=1527, y=325, w=342, h=664)
var pFile6 = new File("/Users/designdrop/Desktop/KLM/assets/photo_slide6_economy_shorthaul.jpg");
if (pFile6.exists) {
    var pGroup6 = targetLayer.groupItems.add();
    var mask6 = pGroup6.pathItems.rectangle(r6[1] - 325, r6[0] + 1527, 342, 664);
    mask6.clipping = true;
    
    var placed6 = pGroup6.placedItems.add();
    placed6.file = pFile6;
    var origH6 = placed6.height;
    var scaleRatio6 = 664.0 / origH6;
    placed6.height = 664;
    placed6.width = placed6.width * scaleRatio6;
    var photoX6 = r6[0] + 1527 - (placed6.width - 342) / 2;
    placed6.position = [photoX6, r6[1] - 325];
    placed6.embed();
    
    mask6.move(pGroup6, ElementPlacement.PLACEATBEGINNING);
    pGroup6.clipped = true;
}

// -------------------------------------------------------------
// EXPORT PREVIEWS OF ALL 6 SLIDES
// -------------------------------------------------------------
var outFolder = new Folder("/Users/designdrop/Desktop/KLM/user_review");
if (!outFolder.exists) outFolder.create();
var expOptions = new ExportOptionsPNG24();
expOptions.antiAliasing = true;
expOptions.transparency = false;
expOptions.artBoardClipping = true;

// Find indices for Slide 1, 2, 3, 4, 5, 6
var exportList = [
    { name: "Slide_1", abIdx: ab1Idx },
    { name: "Slide_2", abIdx: idx2 },
    { name: "Slide_3", abIdx: idx3 },
    { name: "Slide_4", abIdx: idx4 },
    { name: "Slide_5", abIdx: ab5Idx },
    { name: "Slide_6", abIdx: ab6Idx }
];

for (var e = 0; e < exportList.length; e++) {
    var item = exportList[e];
    doc.artboards.setActiveArtboardIndex(item.abIdx);
    var f = new File(outFolder.fsName + "/" + item.name + "_Preview.png");
    doc.exportFile(f, ExportType.PNG24, expOptions);
}

// Save the document
doc.save();

"All slides (2, 3, 4, 5, 6) built, exported, and document saved successfully!";
