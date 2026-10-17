import Cocoa
import CoreGraphics
import Foundation

// MARK: - Key & Mouse Helpers
func postKey(keyCode: CGKeyCode, flags: CGEventFlags = []) {
    let down = CGEvent(keyboardEventSource: nil, virtualKey: keyCode, keyDown: true)
    down?.flags = flags
    down?.post(tap: .cghidEventTap)
    usleep(50000)
    let up = CGEvent(keyboardEventSource: nil, virtualKey: keyCode, keyDown: false)
    up?.flags = flags
    up?.post(tap: .cghidEventTap)
    usleep(80000)
}

func click(at pt: CGPoint) {
    let move = CGEvent(mouseEventSource: nil, mouseType: .mouseMoved, mouseCursorPosition: pt, mouseButton: .left)
    move?.post(tap: .cghidEventTap)
    usleep(100000)
    let down = CGEvent(mouseEventSource: nil, mouseType: .leftMouseDown, mouseCursorPosition: pt, mouseButton: .left)
    down?.post(tap: .cghidEventTap)
    usleep(50000)
    let up = CGEvent(mouseEventSource: nil, mouseType: .leftMouseUp, mouseCursorPosition: pt, mouseButton: .left)
    up?.post(tap: .cghidEventTap)
    usleep(100000)
}

func runCommand(_ cmd: String) -> String {
    let process = Process()
    process.executableURL = URL(fileURLWithPath: "/bin/sh")
    process.arguments = ["-c", cmd]
    let pipe = Pipe()
    process.standardOutput = pipe
    try? process.run()
    process.waitUntilExit()
    let data = pipe.fileHandleForReading.readDataToEndOfFile()
    return String(data: data, encoding: .utf8)?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
}

// MARK: - Window Lookup
func getChatGPTWindow() -> (id: Int, bounds: CGRect, title: String)? {
    let windowList = CGWindowListCopyWindowInfo([.optionOnScreenOnly, .excludeDesktopElements], kCGNullWindowID) as? [[String: Any]] ?? []
    for win in windowList {
        if let ownerName = win[kCGWindowOwnerName as String] as? String, ownerName == "ChatGPT" {
            if let bounds = win[kCGWindowBounds as String] as? [String: Any],
               let x = bounds["X"] as? Double,
               let y = bounds["Y"] as? Double,
               let w = bounds["Width"] as? Double,
               let h = bounds["Height"] as? Double,
               let wid = win[kCGWindowNumber as String] as? Int,
               w > 600 && h > 400 {
                let title = (win[kCGWindowName as String] as? String) ?? ""
                return (wid, CGRect(x: x, y: y, width: w, height: h), title)
            }
        }
    }
    return nil
}

// MARK: - Copy Icon Detector
func findCopyIcon(in bitmap: NSBitmapImageRep, winBounds: CGRect) -> CGPoint? {
    let w = bitmap.pixelsWide
    let h = bitmap.pixelsHigh
    let scaleX = Double(w) / winBounds.width
    let scaleY = Double(h) / winBounds.height
    
    var bestRowY: Int? = nil
    var bestRowXs: [Int] = []
    
    // Scan bottom-to-top, skipping bottom prompt input bar (approx 130pt * scaleY from bottom)
    let startY = Int(Double(h) - (130.0 * scaleY))
    let endY = Int(60.0 * scaleY)
    let scanLeftX = Int(250.0 * scaleX) // skip left navigation sidebar
    let scanRightX = Int(Double(w) - (100.0 * scaleX))
    
    for y in stride(from: startY, through: endY, by: -2) {
        var iconPixels: [Int] = []
        for x in stride(from: scanLeftX, to: scanRightX, by: 2) {
            if let col = bitmap.colorAt(x: x, y: y) {
                // Light grey action button icon pixels in dark theme
                if col.redComponent > 0.40 && col.greenComponent > 0.40 && col.blueComponent > 0.40 &&
                   col.redComponent < 0.85 && col.greenComponent < 0.85 && col.blueComponent < 0.85 {
                    iconPixels.append(x)
                }
            }
        }
        
        // Action bar row has a cluster of icons (copy, dislike, expand)
        if iconPixels.count >= 6 {
            let span = iconPixels.last! - iconPixels.first!
            if span >= 60 && span <= 500 {
                bestRowY = y
                bestRowXs = iconPixels
                break
            }
        }
    }
    
    guard let rowY = bestRowY, !bestRowXs.isEmpty else { return nil }
    
    let minX = bestRowXs.min()!
    // Offset +12 retina pixels to target the center of the first icon (Copy)
    let copyPixelX = Double(minX + 12)
    let copyPixelY = Double(rowY)
    
    let screenX = winBounds.origin.x + (copyPixelX / scaleX)
    let screenY = winBounds.origin.y + (copyPixelY / scaleY)
    return CGPoint(x: screenX, y: screenY)
}

// MARK: - Main Execution
let args = CommandLine.arguments
let command = args.count > 1 ? args[1] : "help"

switch command {
case "send":
    guard args.count > 2 else {
        fputs("Usage: mac_chatgpt send <prompt_file> [new_chat: true/false]\n", stderr)
        exit(1)
    }
    let promptFile = args[2]
    let startNewChat = (args.count > 3 && args[3] == "false") ? false : true
    
    guard let promptText = try? String(contentsOfFile: promptFile, encoding: .utf8) else {
        fputs("Error: Could not read prompt file: \(promptFile)\n", stderr)
        exit(1)
    }
    
    guard let app = NSRunningApplication.runningApplications(withBundleIdentifier: "com.openai.codex").first else {
        fputs("Error: ChatGPT.app is not running.\n", stderr)
        exit(1)
    }
    
    app.activate()
    usleep(300000)
    
    if startNewChat {
        postKey(keyCode: 45, flags: .maskCommand) // Cmd+N
        usleep(400000)
    }
    
    let pasteboard = NSPasteboard.general
    pasteboard.clearContents()
    pasteboard.setString(promptText, forType: .string)
    
    postKey(keyCode: 9, flags: .maskCommand) // Cmd+V
    usleep(300000)
    
    postKey(keyCode: 36) // Return
    print("{\"status\":\"sent\",\"length\":\(promptText.count)}")
    exit(0)

case "extract":
    let maxWait = (args.count > 2) ? (Int(args[2]) ?? 60) : 60
    
    guard let app = NSRunningApplication.runningApplications(withBundleIdentifier: "com.openai.codex").first else {
        fputs("Error: ChatGPT.app not running.\n", stderr)
        exit(1)
    }
    
    guard let win = getChatGPTWindow() else {
        fputs("Error: Could not locate ChatGPT window.\n", stderr)
        exit(1)
    }
    
    let tmpCap = "/tmp/chatgpt_extract_cap_\(ProcessInfo.processInfo.processIdentifier).png"
    let startTime = Date()
    var extractedText: String? = nil
    
    while Date().timeIntervalSince(startTime) < Double(maxWait) {
        // Use screen region capture to ensure clean desktop rendering
        let capCmd = "screencapture -x -R\(Int(win.bounds.origin.x)),\(Int(win.bounds.origin.y)),\(Int(win.bounds.size.width)),\(Int(win.bounds.size.height)) \"\(tmpCap)\""
        _ = runCommand(capCmd)
        
        if let nsImage = NSImage(contentsOfFile: tmpCap),
           let tiffData = nsImage.tiffRepresentation,
           let bitmap = NSBitmapImageRep(data: tiffData) {
            if let screenPt = findCopyIcon(in: bitmap, winBounds: win.bounds) {
                let pasteboard = NSPasteboard.general
                pasteboard.clearContents()
                
                app.activate()
                usleep(150000)
                click(at: screenPt)
                usleep(300000)
                
                if let copied = pasteboard.string(forType: .string), !copied.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                    extractedText = copied
                    try? FileManager.default.removeItem(atPath: tmpCap)
                    break
                }
            }
        }
        
        usleep(1500000) // Poll every 1.5 seconds
    }
    
    try? FileManager.default.removeItem(atPath: tmpCap)
    
    if let result = extractedText {
        let currentWin = getChatGPTWindow()
        let conversationTitle = currentWin?.title ?? win.title
        let jsonOutput: [String: Any] = [
            "success": true,
            "title": conversationTitle,
            "response": result,
            "elapsed_seconds": Date().timeIntervalSince(startTime)
        ]
        if let data = try? JSONSerialization.data(withJSONObject: jsonOutput, options: .prettyPrinted),
           let str = String(data: data, encoding: .utf8) {
            print(str)
            exit(0)
        }
    } else {
        let errOutput: [String: Any] = [
            "success": false,
            "error": "Timed out waiting for Codex generation or copy button."
        ]
        if let data = try? JSONSerialization.data(withJSONObject: errOutput, options: .prettyPrinted),
           let str = String(data: data, encoding: .utf8) {
            print(str)
            exit(1)
        }
    }

case "title":
    guard let win = getChatGPTWindow() else {
        print("{\"success\":false,\"error\":\"ChatGPT window not found\"}")
        exit(1)
    }
    let jsonOutput: [String: Any] = [
        "success": true,
        "title": win.title
    ]
    if let data = try? JSONSerialization.data(withJSONObject: jsonOutput, options: .prettyPrinted),
       let str = String(data: data, encoding: .utf8) {
        print(str)
        exit(0)
    }
    exit(0)

default:
    print("Commands: send <prompt_file> [new_chat], extract [max_wait_seconds], title")
    exit(0)
}
