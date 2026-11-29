import AppKit
import CryptoKit
import OSLog
import UniformTypeIdentifiers
import WebKit

@main
final class GatherlyApp: NSObject, NSApplicationDelegate {
    private var window: NSWindow!
    private var workspace: WKWebView!
    private let smokeTest = CommandLine.arguments.contains("--smoke-test")
    private var testingStarted = false
    private let logger = Logger(subsystem: "com.vicerobotics.gatherly", category: "workspace")

    static func main() {
        let app = NSApplication.shared
        let delegate = GatherlyApp()
        app.setActivationPolicy(.regular)
        app.delegate = delegate
        withExtendedLifetime(delegate) { app.run() }
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let resources = Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true) else {
            fatalError("The Gatherly website is missing from the app bundle.")
        }
        let configuration = WKWebViewConfiguration()
        if smokeTest { configuration.websiteDataStore = .nonPersistent() }
        configuration.setURLSchemeHandler(BundledSite(root: resources), forURLScheme: BundledSite.scheme)
        configuration.userContentController.addScriptMessageHandler(
            ModelMessages(), contentWorld: .page, name: "gatherly"
        )
        let initialFrame = NSRect(x: 0, y: 0, width: 1280, height: 840)
        let webView = WKWebView(frame: initialFrame, configuration: configuration)
        workspace = webView
        webView.autoresizingMask = [.width, .height]
        webView.navigationDelegate = self
        webView.uiDelegate = self

        window = NSWindow(
            contentRect: initialFrame,
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.minSize = NSSize(width: 540, height: 500)
        window.title = "Gatherly"
        window.setFrameAutosaveName("GatherlyMainWindow")
        window.contentView = webView
        window.center()
        installMenu()
        if !smokeTest {
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
        }
        webView.load(URLRequest(url: BundledSite.dashboard))
        if smokeTest {
            Task {
                try? await Task.sleep(for: .seconds(75))
                smokeFailure("Gatherly smoke test timed out.")
            }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    private func installMenu() {
        let root = NSMenu()
        let application = NSMenuItem()
        root.addItem(application)
        let appMenu = NSMenu()
        application.submenu = appMenu
        appMenu.addItem(withTitle: "About Gatherly", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        appMenu.addItem(.separator())
        appMenu.addItem(withTitle: "Hide Gatherly", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        appMenu.addItem(withTitle: "Quit Gatherly", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")

        let edit = NSMenuItem()
        root.addItem(edit)
        let editMenu = NSMenu(title: "Edit")
        edit.submenu = editMenu
        editMenu.addItem(withTitle: "Undo", action: Selector(("undo:")), keyEquivalent: "z")
        editMenu.addItem(withTitle: "Cut", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        editMenu.addItem(withTitle: "Copy", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        editMenu.addItem(withTitle: "Paste", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        editMenu.addItem(withTitle: "Select All", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        let navigation = NSMenuItem()
        root.addItem(navigation)
        let navigationMenu = NSMenu(title: "Navigate")
        navigation.submenu = navigationMenu
        navigationMenu.addItem(withTitle: "Donor Workspace", action: #selector(showDashboard), keyEquivalent: "1").target = self
        navigationMenu.addItem(withTitle: "Demo Home", action: #selector(showDemoHome), keyEquivalent: "2").target = self
        navigationMenu.addItem(.separator())
        navigationMenu.addItem(withTitle: "Open Public Gatherly Site", action: #selector(openPublicSite), keyEquivalent: "").target = self
        NSApp.mainMenu = root
    }

    @objc private func showDashboard() {
        show(BundledSite.dashboard)
    }

    @objc private func showDemoHome() {
        show(BundledSite.demoHome)
    }

    private func show(_ url: URL) {
        if window.contentView !== workspace { window.contentView = workspace }
        workspace.load(URLRequest(url: url))
    }

    @objc private func openPublicSite() {
        NSWorkspace.shared.open(URL(string: "https://kindred-donor-outreach-demo.c-gonzalez3.chatgpt.site/")!)
    }
}

extension GatherlyApp: WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard smokeTest, !testingStarted else { return }
        testingStarted = true
        Task {
            do {
                let report = try await webView.callAsyncJavaScript(Self.smokeScript, arguments: [:],
                    in: nil, contentWorld: .page)
                print("Gatherly smoke test passed: " + String(describing: report ?? ""))
                exit(EXIT_SUCCESS)
            } catch {
                let info = (error as NSError).userInfo
                let detail = info["WKJavaScriptExceptionMessage"] as? String ?? error.localizedDescription
                smokeFailure("Gatherly smoke test failed: " + detail)
            }
        }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) {
        showStartupError(error.localizedDescription)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        showStartupError("The WebKit process stopped.")
    }

    private func showStartupError(_ detail: String) {
        logger.error("Could not open the bundled workspace: \(detail, privacy: .public)")
        if smokeTest { smokeFailure(detail) }
        let message = NSTextField(wrappingLabelWithString: "Gatherly could not open its bundled workspace. Reopen the app to try again.")
        message.alignment = .center
        let stack = NSStackView(views: [message])
        stack.orientation = .vertical
        stack.alignment = .centerX
        stack.edgeInsets = NSEdgeInsets(top: 32, left: 40, bottom: 32, right: 40)
        window.contentView = stack
    }

    private func smokeFailure(_ message: String) -> Never {
        FileHandle.standardError.write(Data((message + "\n").utf8))
        exit(EXIT_FAILURE)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if BundledSite.contains(url) {
            decisionHandler(action.shouldPerformDownload ? .download : .allow)
        } else if url.scheme == "blob", action.shouldPerformDownload,
                  BundledSite.contains(action.sourceFrame.request.url) {
            decisionHandler(.download)
        } else {
            if action.navigationType == .linkActivated, ["https", "http"].contains(url.scheme) {
                NSWorkspace.shared.open(url)
            }
            decisionHandler(.cancel)
        }
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url, ["https", "http"].contains(url.scheme),
           action.navigationType == .linkActivated {
            NSWorkspace.shared.open(url)
        }
        return nil
    }

    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                  suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = suggestedFilename
        panel.beginSheetModal(for: window) { result in
            completionHandler(result == .OK ? panel.url : nil)
        }
    }
}

private final class BundledSite: NSObject, WKURLSchemeHandler {
    static let scheme = "gatherly"
    static let dashboard = URL(string: "gatherly://app/#/dashboard")!
    static let demoHome = URL(string: "gatherly://app/#/welcome")!
    private let root: URL
    private let logger = Logger(subsystem: "com.vicerobotics.gatherly", category: "assets")

    init(root: URL) {
        self.root = root.resolvingSymlinksInPath().standardizedFileURL
    }

    static func contains(_ url: URL?) -> Bool {
        url?.scheme == scheme && url?.host == "app" && url?.port == nil && url?.user == nil
    }

    func webView(_ webView: WKWebView, start task: any WKURLSchemeTask) {
        guard let url = task.request.url, Self.contains(url), (task.request.httpMethod ?? "GET") == "GET" else {
            task.didFailWithError(URLError(.unsupportedURL))
            return
        }

        let path = url.path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        let asset = root.appendingPathComponent(path.isEmpty ? "index.html" : path)
            .resolvingSymlinksInPath().standardizedFileURL
        guard asset.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: asset) else {
            logger.error("Missing bundled asset: \(asset.lastPathComponent, privacy: .public)")
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }

        let extensionName = asset.pathExtension
        let mime: String = switch extensionName {
        case "js", "mjs": "text/javascript"
        case "css": "text/css"
        case "json": "application/json"
        case "woff2": "font/woff2"
        default: UTType(filenameExtension: extensionName)?.preferredMIMEType ?? "application/octet-stream"
        }
        var headers = [
            "Content-Type": mime,
            "Content-Length": String(data.count),
            "Access-Control-Allow-Origin": "null"
        ]
        if extensionName == "html" {
            // The app sandbox lets WebKit start. The workspace only loads bundled resources.
            headers["Content-Security-Policy"] = """
                default-src 'none'; script-src gatherly:; style-src gatherly: 'unsafe-inline';                 img-src gatherly: data: blob:; font-src gatherly:; connect-src gatherly:;                 media-src gatherly: blob:; manifest-src gatherly:; base-uri 'none'; form-action 'none'
                """
        }
        if let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers) {
            task.didReceive(response)
        } else {
            task.didReceive(URLResponse(url: url, mimeType: mime, expectedContentLength: data.count, textEncodingName: nil))
        }
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: any WKURLSchemeTask) {}
}

@MainActor
private final class ModelMessages: NSObject, WKScriptMessageHandlerWithReply {
    private let agent = OnDeviceAgent()

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, BundledSite.contains(message.frameInfo.request.url),
              let body = message.body as? [String: Any], let operation = body["operation"] as? String else {
            replyHandler(nil, "Gatherly requires a request from the bundled workspace.")
            return
        }

        switch operation {
        case "status":
            replyHandler(agent.readiness, nil)
        case "chat":
            Task { replyHandler(await agent.respond(to: body), nil) }
        case "sha256":
            guard let encoded = body["base64"] as? String, encoded.utf8.count <= 1_400_000,
                  let data = Data(base64Encoded: encoded), data.count <= 1024 * 1024 else {
                replyHandler(nil, "The local sample file is invalid or too large.")
                return
            }
            let hex = SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
            replyHandler(hex, nil)
        default:
            replyHandler(nil, "Unknown Gatherly operation.")
        }
    }
}
