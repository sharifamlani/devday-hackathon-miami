# Gatherly for macOS

The Mac demo bundles the Gatherly frontend from `web/` and the existing fictional donor snapshot. It opens in a native window and uses Apple’s on-device Foundation Models framework for **Ask the agent**. The app includes the donor workspace, sample import, calendar and tasks, duplicate review, and draft review. Approving a draft saves the approval in the demo. There’s no mail, calling, or live research service in the bundle.

## Build and run

Use an Apple Silicon Mac with macOS 26 or later, a current Xcode with the macOS SDK, XcodeGen, Node.js 22, and npm. Turn on Apple Intelligence and let its model finish downloading.

From the repository root:

```sh
./macos/build.sh
node --test macos/demo.test.cjs
macos/.build/Gatherly.app/Contents/MacOS/Gatherly --smoke-test
open macos/.build/Gatherly.app
```

The script builds the existing web source with Vite, bundles sample files and assets, generates the Xcode project, and produces an ad-hoc signed local app. The generated project is at `macos/Gatherly.xcodeproj`. TestFlight archives use the same project with your Apple Developer team’s signing configuration.

The smoke test submits a real prompt to the on-device model from the bundled WebKit app using temporary demo data.

**Navigate → Demo Home** opens the bundled promotional page. **Navigate → Donor Workspace** returns to the dashboard. **Navigate → Open Public Gatherly Site** opens the hosted demo in the default browser. Each copy starts from the same fictional snapshot and keeps its own edits.

The **On-device agent** status appears in the lower right when Apple’s model is ready. Try “Which donors have a gift alert?” and “Draft a follow-up email for Hye-jin Park.” Review the generated draft on her profile. Changes stay on the current Mac and can be cleared from the demo menu.

## How it runs

- WebKit loads bundled files using the app’s internal URL scheme. There is no local HTTP server or browser extension to install.
- The bundled demo adapter handles the web UI’s usual endpoints in the app, including writes against its fictional workspace. Swift handles model requests from the bundled main frame and limits their input size.
- When the Apple model is unavailable the demo shows why and offers its scripted responses.
