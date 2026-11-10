#target illustrator

(function() {
    if (app.documents.length === 0) {
        alert("Please open an Adobe Illustrator document first.", "No Open Document");
        return;
    }

    var win = new Window("dialog", "Illustrator → WhatsApp Dispatch");
    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 10;
    win.margins = 16;

    // Coordinator Presets
    var presetPanel = win.add("panel", undefined, "Design Drop Coordinator");
    presetPanel.orientation = "row";
    presetPanel.spacing = 8;

    var btnA = presetPanel.add("button", undefined, "@Anjali (a)");
    var btnM = presetPanel.add("button", undefined, "@Mahir (m)");
    var btnS = presetPanel.add("button", undefined, "@Sonal (s)");
    var btnAk = presetPanel.add("button", undefined, "@Akshay (ak)");

    // Manual Input Group
    var inputGroup = win.add("group");
    inputGroup.orientation = "column";
    inputGroup.alignChildren = ["fill", "top"];
    inputGroup.spacing = 6;

    var toRow = inputGroup.add("group");
    toRow.orientation = "row";
    toRow.add("statictext", undefined, "Send to:");
    var toInput = toRow.add("edittext", undefined, "a");
    toInput.characters = 20;

    var abRow = inputGroup.add("group");
    abRow.orientation = "row";
    abRow.add("statictext", undefined, "Artboards:");
    var abInput = abRow.add("edittext", undefined, "all");
    abInput.characters = 20;
    abInput.helpTip = "e.g. 'all', 'active', '2,4', or '1-3'";

    btnA.onClick = function() { toInput.text = "a"; };
    btnM.onClick = function() { toInput.text = "m"; };
    btnS.onClick = function() { toInput.text = "s"; };
    btnAk.onClick = function() { toInput.text = "ak"; };

    // Action Buttons
    var btnGroup = win.add("group");
    btnGroup.alignment = ["right", "bottom"];
    var cancelBtn = btnGroup.add("button", undefined, "Cancel", { name: "cancel" });
    var sendBtn = btnGroup.add("button", undefined, "Send to WhatsApp", { name: "ok" });

    if (win.show() === 1) {
        var targetTo = toInput.text.replace(/^\s+|\s+$/g, "");
        var targetAb = abInput.text.replace(/^\s+|\s+$/g, "");
        if (!targetTo) {
            alert("Please specify a recipient or coordinator initial (e.g. a, m, s, ak).");
            return;
        }

        // Trigger background dispatch script via AppleScript
        var appleScriptCode = 
            'do shell script "/Users/admin/.gemini/config/skills/illustrator-export-whatsapp/bin/dispatch.sh ' + 
            targetTo + ' ' + targetAb + ' > /dev/null 2>&1 &"';
        
        app.doScript(appleScriptCode, ScriptLanguage.APPLESCRIPT);
    }
})();
