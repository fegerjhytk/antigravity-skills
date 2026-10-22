import Cocoa
import Carbon

enum ArtboardMode: String, CaseIterable {
    case all = "all"
    case active = "active"

    var displayName: String {
        switch self {
        case .all: return "All Artboards"
        case .active: return "Active Artboard Only"
        }
    }
}

class AppDelegate: NSObject, NSApplicationDelegate {
    var statusItem: NSStatusItem!
    let dispatchScript = "/Users/deep/.gemini/config/skills/illustrator-export-whatsapp/bin/dispatch.sh"
    let statusUrl = URL(string: "http://127.0.0.1:19876/status")!
    
    private var isBusy = false
    private var animTimer: Timer?
    private var animFrame = 0
    private var hotKeyRef: EventHotKeyRef?
    private var eventHandlerRef: EventHandlerRef?

    private var statusMenuItem: NSMenuItem!
    private var modeAllItem: NSMenuItem!
    private var modeActiveItem: NSMenuItem!

    var currentMode: ArtboardMode {
        get {
            let saved = UserDefaults.standard.string(forKey: "AIWA_ArtboardMode") ?? "all"
            return ArtboardMode(rawValue: saved) ?? .all
        }
        set {
            UserDefaults.standard.set(newValue.rawValue, forKey: "AIWA_ArtboardMode")
            updateModeMenuChecks()
        }
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        resetStatusIcon()

        buildMenu()
        installGlobalHotkey()
        checkConnectionHealth()

        // Check health periodically every 15s
        Timer.scheduledTimer(withTimeInterval: 15.0, repeats: true) { [weak self] _ in
            self?.checkConnectionHealth()
        }
    }

    func resetStatusIcon() {
        if let button = statusItem.button {
            if let image = NSImage(systemSymbolName: "paperplane.fill", accessibilityDescription: "Illustrator WhatsApp Dispatch") {
                image.isTemplate = true
                button.image = image
            } else {
                button.title = "WA"
            }
            button.toolTip = "Illustrator → WhatsApp Dispatcher (⌥⇧⌘W)"
        }
    }

    func symbolImage(_ name: String) -> NSImage? {
        if let img = NSImage(systemSymbolName: name, accessibilityDescription: nil) {
            img.isTemplate = true
            return img
        }
        return nil
    }

    func buildMenu() {
        let menu = NSMenu()
        menu.autoenablesItems = false

        // Connection Health Status
        statusMenuItem = NSMenuItem(title: "WhatsApp: Checking...", action: #selector(checkConnectionHealth), keyEquivalent: "")
        statusMenuItem.target = self
        statusMenuItem.image = symbolImage("circle.dotted")
        menu.addItem(statusMenuItem)

        menu.addItem(NSMenuItem.separator())

        // Quick Coordinator Dispatches
        let anjaliItem = NSMenuItem(title: "Send to Anjali (@Anjali)", action: #selector(sendAnjali), keyEquivalent: "1")
        anjaliItem.target = self
        anjaliItem.image = symbolImage("person.crop.circle.fill")
        menu.addItem(anjaliItem)

        let mahirItem = NSMenuItem(title: "Send to Mahir (@Mahir)", action: #selector(sendMahir), keyEquivalent: "2")
        mahirItem.target = self
        mahirItem.image = symbolImage("person.crop.circle.fill")
        menu.addItem(mahirItem)

        let sonalItem = NSMenuItem(title: "Send to Sonal (@Sonal)", action: #selector(sendSonal), keyEquivalent: "3")
        sonalItem.target = self
        sonalItem.image = symbolImage("person.crop.circle.fill")
        menu.addItem(sonalItem)

        let akshayItem = NSMenuItem(title: "Send to Akshay (@Akshay)", action: #selector(sendAkshay), keyEquivalent: "4")
        akshayItem.target = self
        akshayItem.image = symbolImage("person.crop.circle.fill")
        menu.addItem(akshayItem)

        menu.addItem(NSMenuItem.separator())

        // Artboard Mode Submenu
        let modeSubmenu = NSMenu()
        modeAllItem = NSMenuItem(title: "All Artboards (300 PPI)", action: #selector(setModeAll), keyEquivalent: "")
        modeAllItem.target = self
        modeActiveItem = NSMenuItem(title: "Active Artboard Only", action: #selector(setModeActive), keyEquivalent: "")
        modeActiveItem.target = self
        modeSubmenu.addItem(modeAllItem)
        modeSubmenu.addItem(modeActiveItem)

        let modeParent = NSMenuItem(title: "Export Scope", action: nil, keyEquivalent: "")
        modeParent.submenu = modeSubmenu
        modeParent.image = symbolImage("rectangle.stack")
        menu.addItem(modeParent)
        updateModeMenuChecks()

        // Custom Recipient / Artboards
        let customItem = NSMenuItem(title: "Custom Recipient / Artboards...", action: #selector(sendCustom), keyEquivalent: "w")
        customItem.target = self
        customItem.image = symbolImage("slider.horizontal.3")
        menu.addItem(customItem)

        let folderItem = NSMenuItem(title: "Open Output Folder (~/Desktop/Output)", action: #selector(openOutputFolder), keyEquivalent: "o")
        folderItem.target = self
        folderItem.image = symbolImage("folder.fill")
        menu.addItem(folderItem)

        menu.addItem(NSMenuItem.separator())

        // Shortcut Info Item
        let hotkeyInfo = NSMenuItem(title: "Global Shortcut: ⌥⇧⌘W", action: nil, keyEquivalent: "")
        hotkeyInfo.isEnabled = false
        menu.addItem(hotkeyInfo)

        let quitItem = NSMenuItem(title: "Quit", action: #selector(quitApp), keyEquivalent: "q")
        quitItem.target = self
        quitItem.image = symbolImage("power")
        menu.addItem(quitItem)

        statusItem.menu = menu
    }

    func updateModeMenuChecks() {
        let isAll = currentMode == .all
        modeAllItem?.state = isAll ? .on : .off
        modeActiveItem?.state = isAll ? .off : .on
    }

    @objc func setModeAll() {
        currentMode = .all
    }

    @objc func setModeActive() {
        currentMode = .active
    }

    @objc func checkConnectionHealth() {
        var req = URLRequest(url: statusUrl)
        req.timeoutInterval = 3.0
        URLSession.shared.dataTask(with: req) { [weak self] data, response, error in
            DispatchQueue.main.async {
                guard let self = self else { return }
                if let data = data,
                   let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
                   let connected = json["connected"] as? Bool {
                    let hasQr = json["has_qr"] as? Bool ?? false
                    if connected {
                        self.statusMenuItem.title = "WhatsApp: Connected"
                        self.statusMenuItem.image = self.symbolImage("checkmark.circle.fill")
                        self.statusMenuItem.action = #selector(self.checkConnectionHealth)
                    } else if hasQr {
                        self.statusMenuItem.title = "WhatsApp: Scan QR Code (Click here)"
                        self.statusMenuItem.image = self.symbolImage("qrcode")
                        self.statusMenuItem.action = #selector(self.openQrPage)
                    } else {
                        self.statusMenuItem.title = "WhatsApp: Standby (Auto-connects on send)"
                        self.statusMenuItem.image = self.symbolImage("circle.dotted")
                        self.statusMenuItem.action = #selector(self.checkConnectionHealth)
                    }
                } else {
                    self.statusMenuItem.title = "WhatsApp: Daemon Inactive (Click to test)"
                    self.statusMenuItem.image = self.symbolImage("exclamationmark.circle")
                    self.statusMenuItem.action = #selector(self.checkConnectionHealth)
                }
            }
        }.resume()
    }

    @objc func openQrPage() {
        if let url = URL(string: "http://127.0.0.1:19876/qr") {
            NSWorkspace.shared.open(url)
        }
    }

    // MARK: - Animation
    func startUploadAnimation() {
        isBusy = true
        animFrame = 0
        let symbols = ["arrow.up.circle", "arrow.up.circle.fill", "arrow.up.circle"]
        animTimer = Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] _ in
            guard let self = self, let button = self.statusItem.button else { return }
            self.animFrame += 1
            let sym = symbols[self.animFrame % symbols.count]
            if let img = NSImage(systemSymbolName: sym, accessibilityDescription: "Uploading") {
                img.isTemplate = true
                button.image = img
            }
        }
    }

    func stopUploadAnimation(success: Bool) {
        animTimer?.invalidate()
        animTimer = nil
        isBusy = false

        if let button = statusItem.button {
            let finishSymbol = success ? "checkmark.circle.fill" : "exclamationmark.triangle.fill"
            if let img = NSImage(systemSymbolName: finishSymbol, accessibilityDescription: "Done") {
                img.isTemplate = true
                button.image = img
            }
            if success {
                NSSound(named: "Glass")?.play()
            }
        }

        // Revert back to paperplane icon after 3.5 seconds
        DispatchQueue.main.asyncAfter(deadline: .now() + 3.5) { [weak self] in
            guard let self = self, !self.isBusy else { return }
            self.resetStatusIcon()
        }
    }

    // MARK: - Dispatch Actions
    @objc func sendAnjali() { runDispatch(recipient: "a") }
    @objc func sendMahir() { runDispatch(recipient: "m") }
    @objc func sendSonal() { runDispatch(recipient: "s") }
    @objc func sendAkshay() { runDispatch(recipient: "ak") }
    @objc func sendCustom() { runDispatch(recipient: nil) }

    func runDispatch(recipient: String?) {
        guard !isBusy else { return }
        startUploadAnimation()

        let artboardArg = currentMode.rawValue

        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            guard let self = self else { return }

            let task = Process()
            task.launchPath = "/bin/bash"
            if let rec = recipient {
                task.arguments = [self.dispatchScript, rec, artboardArg]
            } else {
                task.arguments = [self.dispatchScript]
            }

            task.launch()
            task.waitUntilExit()

            let success = (task.terminationStatus == 0)
            DispatchQueue.main.async {
                self.stopUploadAnimation(success: success)
            }
        }
    }

    @objc func openOutputFolder() {
        let path = NSString(string: "~/Desktop/Output").expandingTildeInPath
        NSWorkspace.shared.open(URL(fileURLWithPath: path))
    }

    // MARK: - Global Carbon Hotkey (⌥⇧⌘W)
    func installGlobalHotkey() {
        var eventType = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
        let appTarget = GetApplicationEventTarget()

        let callback: EventHandlerUPP = { _, event, userData in
            guard let userData = userData else { return noErr }
            let appDelegate = Unmanaged<AppDelegate>.fromOpaque(userData).takeUnretainedValue()
            DispatchQueue.main.async {
                appDelegate.sendCustom()
            }
            return noErr
        }

        InstallEventHandler(appTarget, callback, 1, &eventType, Unmanaged.passUnretained(self).toOpaque(), &eventHandlerRef)

        let hotKeyID = EventHotKeyID(signature: 0x41495741, id: 1) // "AIWA"
        let modifiers = UInt32(cmdKey | optionKey | shiftKey)
        RegisterEventHotKey(UInt32(kVK_ANSI_W), modifiers, hotKeyID, appTarget, 0, &hotKeyRef)
    }

    @objc func quitApp() {
        if let hk = hotKeyRef { UnregisterEventHotKey(hk) }
        if let eh = eventHandlerRef { RemoveEventHandler(eh) }
        NSApplication.shared.terminate(self)
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.accessory)
app.run()
