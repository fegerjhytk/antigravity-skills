#target illustrator

function resolveLocal(subPath) {
    var home = Folder.userData.parent.parent.fsName;
    return new File(home + subPath);
}

// 1. Ingest Data
var contentFile = resolveLocal("/Downloads/compact_content.txt");
if (!contentFile.exists) {
    throw new Error("Missing ~/Downloads/compact_content.txt");
}

contentFile.open("r");
var cardData = {};
while (!contentFile.eof) {
    var line = contentFile.readln();
    var idx = line.indexOf(":");
    if (idx !== -1) {
        var k = line.substring(0, idx).replace(/^\s+|\s+$/g, "");
        var v = line.substring(idx + 1).replace(/^\s+|\s+$/g, "");
        cardData[k] = v;
    }
}
contentFile.close();

var personName = cardData.NAME || "Name";
var phoneNumber = cardData.PHONE || "";
var companyName = cardData.COMPANY || "COMPANY";
var fullAddress = cardData.ADDRESS || "";

// 2. Discover Desktop Logo
var logoFile = resolveLocal("/Desktop/logo.png");
if (!logoFile.exists) logoFile = resolveLocal("/Desktop/logo.ai");
if (!logoFile.exists) logoFile = resolveLocal("/Desktop/logo.svg");

// 3. Document Setup (85x55 mm, 2 Artboards, CMYK)
var mm = 2.834645;
var doc = app.documents.add(DocumentColorSpace.CMYK, 85 * mm, 55 * mm, 2);
doc.artboards[0].name = "Card_Front";
doc.artboards[1].name = "Card_Back";

// Colors
var cRed = new CMYKColor(); cRed.cyan = 0; cRed.magenta = 95; cRed.yellow = 90; cRed.black = 0;
var cDark = new CMYKColor(); cDark.cyan = 0; cDark.magenta = 0; cDark.yellow = 0; cDark.black = 95;
var cWhite = new CMYKColor(); cWhite.cyan = 0; cWhite.magenta = 0; cWhite.yellow = 0; cWhite.black = 0;
var cGray = new CMYKColor(); cGray.cyan = 0; cGray.magenta = 0; cGray.yellow = 0; cGray.black = 25;

// === ARTBOARD 1 (FRONT) ===
var bgFront = doc.pathItems.rectangle(55 * mm, 0, 85 * mm, 55 * mm);
bgFront.fillColor = cWhite;
bgFront.stroked = false;

// Name & Accent Bar
var tfName = doc.textFrames.add();
tfName.contents = personName;
tfName.top = 43 * mm; tfName.left = 7 * mm;
tfName.textRange.characterAttributes.size = 11;
tfName.textRange.characterAttributes.fillColor = cDark;

var bar = doc.pathItems.rectangle(37 * mm, 7 * mm, 8 * mm, 1 * mm);
bar.fillColor = cRed; bar.stroked = false;

// Single Phone Icon Badge + Number
var phoneBadge = doc.pathItems.ellipse(31.5 * mm, 7 * mm, 4.5 * mm, 4.5 * mm);
phoneBadge.fillColor = cRed; phoneBadge.stroked = false;

var tfPhone = doc.textFrames.add();
tfPhone.contents = phoneNumber;
tfPhone.top = 31 * mm; tfPhone.left = 13.5 * mm;
tfPhone.textRange.characterAttributes.size = 8;
tfPhone.textRange.characterAttributes.fillColor = cDark;

// Address
var tfAddress = doc.textFrames.add();
tfAddress.contents = fullAddress;
tfAddress.top = 22 * mm; tfAddress.left = 7 * mm;
tfAddress.textRange.characterAttributes.size = 6;
tfAddress.textRange.characterAttributes.fillColor = cDark;

// Center Divider
var divider = doc.pathItems.rectangle(46 * mm, 44 * mm, 0.3 * mm, 37 * mm);
divider.fillColor = cGray; divider.stroked = false;

// Front Logo & Company
if (logoFile.exists) {
    var frontLogo = doc.placedItems.add();
    frontLogo.file = logoFile;
    frontLogo.top = 44 * mm; frontLogo.left = 49 * mm;
    frontLogo.width = 18 * mm; frontLogo.height = 18 * mm;
    try { frontLogo.embed(); } catch(e) {}
}

var tfCompFront = doc.textFrames.add();
tfCompFront.contents = companyName;
tfCompFront.top = 22 * mm; tfCompFront.left = 47 * mm;
tfCompFront.textRange.characterAttributes.size = 8.5;
tfCompFront.textRange.characterAttributes.fillColor = cRed;

// === ARTBOARD 2 (BACK) ===
var xOff = 105 * mm;
var bgBack = doc.pathItems.rectangle(55 * mm, xOff, 85 * mm, 55 * mm);
bgBack.fillColor = cRed; bgBack.stroked = false;

if (logoFile.exists) {
    var backLogo = doc.placedItems.add();
    backLogo.file = logoFile;
    backLogo.top = 42 * mm; backLogo.left = xOff + (33.5 * mm);
    backLogo.width = 18 * mm; backLogo.height = 18 * mm;
    try { backLogo.embed(); } catch(e) {}
}

var tfCompBack = doc.textFrames.add();
tfCompBack.contents = companyName;
tfCompBack.top = 20 * mm; tfCompBack.left = xOff + (18 * mm);
tfCompBack.textRange.characterAttributes.size = 13;
tfCompBack.textRange.characterAttributes.fillColor = cWhite;

// Save Unflattened .AI directly to Desktop
var safeName = personName.replace(/\s+/g, "_");
var saveTarget = resolveLocal("/Desktop/Compact_VCard_" + safeName + ".ai");
doc.saveAs(saveTarget, new IllustratorSaveOptions());
