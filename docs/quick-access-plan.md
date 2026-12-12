# Mexboard: Quick Access Plan (phone and desktop)

Goal, on phone and desktop: **send what's on the phone's clipboard, or copy the newest clip, in one gesture, without hunting for the app.** Opening Mexboard, finding the clip and tapping Copy is three steps too many when you just want the link you copied on your desktop.

This plan builds on [design-plan.md](./design-plan.md) and the sync API now on the server (`/ws?deviceId=…&protocol=json`, `GET /api/clips`, `/api/devices`).

---

## 1. The two jobs

| Job | What the user wants | Hard part |
|---|---|---|
| **Copy latest** | "Put the clip I just copied on my desktop onto my phone's clipboard." | Writing the clipboard from outside the app. |
| **Send clipboard** | "Send what I just copied on my phone to my desktop." | *Reading* the clipboard from outside the app. |

Every entry point below is judged by how many taps it takes for each job and whether the OS lets it happen without opening the app.

## 2. What the OS allows

| | iOS 17 / 18 | Android 10+ |
|---|---|---|
| Write clipboard from the background | Not reliable from a widget or intent: **must verify on a device** (see §8). Safe path: open the app briefly. | Allowed. A notification action, widget button or tile can copy without opening the UI. |
| Read clipboard from the background | No. Reading shows the "Allow paste" prompt, unless the user set **Settings → Mexboard → Paste from Other Apps → Allow**. | No. `getPrimaryClip()` returns null unless the app (or a transparent activity of ours) has window focus. |
| Workaround for reading | Let **Shortcuts** read it: its *Get Clipboard* action is the system's own, so it passes the text to our intent with no prompt. The share sheet also hands text over directly. | A transparent activity that takes focus for a moment, reads, sends and closes. The text-selection menu (`PROCESS_TEXT`) and share sheet hand text over directly. |

Takeaway: **"send" works best when the user hands us the text** (share sheet, text selection, Shortcuts). **"Copy" is easy on Android, and on iOS it may need a split-second app launch.**

## 3. Entry points

Ranked by value for effort. ✅ = no app UI shown, ↗ = opens the app briefly.

### 3.1 Home-screen quick actions (both platforms, phase A)

Long-press the app icon:

- **Copy latest clip** ↗. Opens to the Inbox, copies the newest received clip, shows the "Copied" toast. One long-press, one tap.
- **Send clipboard** ↗. Opens the Send screen with the iOS Paste button focused (Android reads it directly since the app has focus).
- **Recent clips** (dynamic, up to 2): the last received clip previews, e.g. "github.com/skuong/…". Tapping copies that clip.

Library: `expo-quick-actions` (Evan Bacon), or the router-aware `expo-quick-actions/router` hook. Pure JS + config plugin, no native code of ours.

### 3.2 Share sheet: "Send to Mexboard" (both, phase A)

Select text or a link in any app → Share → **Mexboard**. A small sheet in the Mexboard style shows the text, a **Send** button (white, full width), and the result ("Sent to 2 devices"). No clipboard read needed at all.

- iOS: share extension target. Needs the session token and server URL from an **App Group** / shared keychain (§5). Posts to `POST /api/clips` (§6).
- Android: an `ACTION_SEND` intent filter on a translucent activity. Same activity is reused by §3.4.
- Library: `expo-share-intent` for the plumbing, or `@bacons/apple-targets` `type: "share"` if we want a custom native iOS sheet that doesn't boot React Native (faster, smaller memory limit — share extensions are capped around 120 MB).

### 3.3 Siri, Shortcuts, Action Button, Back Tap (iOS, phase B)

Two App Intents:

| Intent | Input | Output | Runs |
|---|---|---|---|
| **Send to Mexboard** | `text: String` | "Sent to Workstation" | ✅ in the background |
| **Get Latest Clip** | none | `String` (the clip) | ✅ in the background |

We ship two ready-made Shortcuts (iCloud links on the Settings → *Quick access* screen):

- **"Send Clipboard to Mexboard"**: *Get Clipboard* → *Send to Mexboard*. No paste prompt, because Shortcuts reads the clipboard, not us.
- **"Copy from Mexboard"**: *Get Latest Clip* → *Copy to Clipboard*. Shortcuts writes the clipboard, which sidesteps our background-write question entirely.

The user can then bind either to the **Action Button** (iPhone 15 Pro and later), **Back Tap** (Accessibility → Touch → Back Tap: double-tap the back of the phone), Siri ("Hey Siri, copy from Mexboard") or Spotlight. This is the closest iOS gets to a truly zero-screen gesture.

`AppShortcutsProvider` makes the intents appear in Shortcuts and Spotlight without the user building anything.

Library: `expo-app-intents` (Expo's package for App Intents, see [Expo blog](https://expo.dev/blog/introducing-expo-app-intents)). Fallback: Swift intents in an `@bacons/apple-targets` `app-intent` target.

### 3.4 Android Quick Settings tile (Android, phase B)

Pull down the shade → **Mexboard** tile. Tap: sends the clipboard. Long-press (system behaviour): opens the app.

- `TileService.onClick` → `startActivityAndCollapse(PendingIntent)` (required form on Android 14+) launches a **transparent, no-animation activity**.
- When that activity gets `onWindowFocusChanged(true)` it reads the clipboard, posts it, shows a native toast "Sent to Workstation" and finishes. Under a second, no visible screen.
- Tile subtitle shows sync state: "Ready", "Sending…", "Sent".
- A second tile, **Copy latest**, fetches `GET /api/clips/latest` and writes the clipboard ✅.

This needs a small Kotlin module (local Expo module under `modules/quick-tile`), since no maintained library covers it.

### 3.5 Android text-selection menu (Android, phase B)

Select text anywhere → the floating menu shows **Send to Mexboard** (`ACTION_PROCESS_TEXT`). Reuses the §3.2 transparent activity. Zero clipboard involvement, two taps.

### 3.6 Home- and Lock-Screen widgets (both, phase C)

**Small / Lock-Screen widget:** the newest clip, monospace, two lines, masked if it's a secret. Tapping it copies it.
**Medium widget:** newest clip + the previous two, plus two square buttons: **Copy** and **Send clipboard**.

```
┌──────────────────────────────────────┐
│ ● Mexboard              from Workstation │
│ https://github.com/skuong/mexboard   │
│ ───────────────────────────────────  │
│ npm run dev                     2m   │
│ ••••••••  secret                8m   │
│ [ ⧉ Copy ]          [ ↑ Send clip ]  │
└──────────────────────────────────────┘
```

Black background, hairline divider, white Copy button: same tokens as the app. Light mode inverts.

- **Copy** button: iOS 17 interactive widget → App Intent. If background pasteboard writes work (§8), it copies ✅; otherwise the intent sets `openAppWhenRun` and the app copies on launch ↗. Android: a broadcast `PendingIntent` copies ✅.
- **Send clipboard** button: opens `mexboard://send?paste=1` ↗ (neither OS lets a widget read the clipboard).
- **Freshness:** the app writes the newest three clips to shared storage (App Group `UserDefaults` / Android `SharedPreferences`) every time a clip arrives, then asks the system to reload widgets. When the app is closed, the push notification path (already built) can update it too: on iOS via a notification service extension, on Android in the background message handler.
- **Privacy:** widget content follows the existing **Show clip in notifications** setting. Off ⇒ the widget shows "New clip from Workstation · tap to copy" instead of the text. Secrets are always masked.

Libraries: `expo-widgets` (stable in SDK 56, React components via Expo UI; see [Expo docs](https://docs.expo.dev/versions/v56.0.0/sdk/widgets/)) for iOS; `react-native-android-widget` for Android until `expo-widgets` covers Android in our SDK.

### 3.7 iOS 18 Control Center / Lock-Screen controls (iOS, phase C)

Two `ControlWidgetButton`s, reusing the §3.3 intents: **Copy from Mexboard** and **Send to Mexboard**. They can sit in Control Center, on the Lock Screen (replacing the flashlight/camera buttons) or on the Action Button. Same clipboard rules as widgets: Copy may open the app for a moment; Send opens the Send screen.

### 3.8 Notification actions (already half built)

Today the **Copy** action opens the app. On **Android**, change it to a background action that writes the clipboard directly ✅. iOS keeps opening the app.

## 4. Summary: taps per job

| Entry point | Copy latest | Send clipboard | Platform | Phase |
|---|---|---|---|---|
| Quick action (long-press icon) | 2 ↗ | 3 ↗ | both | A |
| Share sheet | — | 2–3 ✅ (selected text) | both | A |
| Shortcut on Action Button / Back Tap | **1 ✅** | **1 ✅** | iOS | B |
| Quick Settings tile | **1 ✅** | **1 ✅** | Android | B |
| Text-selection menu | — | 2 ✅ (selected text) | Android | B |
| Widget | 1 ✅ / ↗ | 1 ↗ | both | C |
| Control Center control | 1 ✅ / ↗ | 1 ↗ | iOS 18 | C |
| Notification action | 1 ✅ (Android) / ↗ | — | both | now |

## 5. Shared auth for extensions and widgets

Extensions, intents and tiles run outside the React Native app, so they can't use `expo-secure-store` as the app uses it today.

- **iOS:** move the session token into a **shared keychain access group** (`group.com.mexboard`) and the server URL + device id into the **App Group** `UserDefaults`. The extension reads both and calls the REST API itself. Sign-out clears both.
- **Android:** the tile and activities are in the same app process, so they can read the existing secure store via a tiny native helper; nothing to share.
- Widgets never hold the token: they show what the app wrote to shared storage, and their buttons call intents that do hold it.

## 6. Server changes (`mexboard.com/apps/hono`)

Extensions can't keep a WebSocket open, so they need plain HTTP:

1. **`POST /api/clips`** `{content, deviceId}` → validated with the same zod schema, forwarded to the user's Durable Object via a new `broadcastClip()` RPC, which reuses today's buffer + fan-out + push path. Returns `{clip, deliveredTo: ["Workstation"]}` so the UI can say who got it.
2. **`GET /api/clips/latest`** → the newest clip not sent by the calling device, or 204. Saves widgets and intents from filtering `/api/clips?since=`.
3. Rate-limit both per user (the existing socket path has none either; worth adding together).

## 7. App changes

- `src/features/quick-access/`: one folder for everything here.
  - `lib/publish-widget-snapshot.ts`: writes the newest 3 clips (masked as needed) to shared storage and reloads widgets. Called from `handleServerMessage` and `sendClip`.
  - `lib/handle-launch-action.ts`: one place that turns a quick action, deep link (`mexboard://copy-latest`, `mexboard://send?paste=1`) or intent launch into "copy the newest clip" or "open Send".
  - `hooks/use-quick-actions.ts`: registers the static and dynamic quick actions.
  - `components/quick-access-settings.tsx`: a **Quick access** row in Settings → a screen with the Shortcut install links, the "Paste from Other Apps: Allow" tip (iOS), and "Add the tile" (Android `requestAddTileService`).
- `modules/quick-tile/` (Kotlin, Android): tile service + transparent send activity + copy broadcast receiver.
- `targets/` (iOS, via `@bacons/apple-targets` where Expo packages don't cover it): share extension, control widgets.
- `app.json`: App Group + keychain group entitlements, quick-action plugin, widget plugin, Android intent filters (`SEND`, `PROCESS_TEXT`).

## 8. Things to verify on a real device before building

1. **Can an iOS App Intent write `UIPasteboard` without opening the app** when triggered from a widget or Control Center? If yes, "Copy" is ✅ everywhere on iOS. If no, use `openAppWhenRun` and keep the launch as fast as possible (skip the splash, copy before first render).
2. Does the Android transparent activity get focus reliably from a tile on Android 14/15 and on Samsung/Xiaomi skins? Android 12+ shows a "Mexboard pasted from your clipboard" toast; acceptable, but confirm it's not blocked.
3. Memory: does a React Native share extension fit iOS's limit with our bundle? If not, write that extension in SwiftUI (it's one text view and one button).
4. `expo-app-intents` and `expo-widgets` compatibility with each other and with SDK 56 in a single build.

## 9. Desktop (`skuong/mexboard`, Tauri)

### 9.1 What desktop does today

- **Sends every new text copy automatically** while connected (`clipboard/monitoring.rs` → `send_text_via_websocket`). Images aren't sent. There's no way to copy something on the desktop *without* it reaching the phone, password-manager copies included.
- **Saves received text to history** (`connect_websocket.rs`) but never puts it on the system clipboard.
- Uses the legacy `/ws/:userId` text protocol, with no device id, so phones label it "desktop".
- Already has the infrastructure to build on:
  - **System-wide shortcuts:** the `GlobalShortcutAction` enum, which stores the key combo in settings, sets a default per OS and lets the user rebind it in Preferences.
  - **CLI subcommands:** `mexboard show` and `mexboard paste-next`. Wayland users bind these in their desktop's keyboard settings.
  - **Other building blocks:** a tray menu, the `mexboard://` deep link, and Ctrl/Cmd+key simulation with `enigo`.

### 9.2 New: a "when to send" setting

Preferences → Sync → **Send copies to your phone**:

- **Automatically** (today's behaviour, stays the default for existing users).
- **Only when I ask** (default for new users): copies stay on the desktop until you use one of the actions below.

Either way, skip copies that password managers mark as secret:

| OS | Clipboard type that marks a copy as secret |
|---|---|
| macOS | `org.nspasteboard.ConcealedType` |
| Windows | `ExcludeClipboardContentFromMonitorProcessing` |
| KDE | `x-kde-passwordManagerHint` |

`arboard` doesn't expose these types, so this needs a small per-OS check next to `read_text`.

### 9.3 New actions, reachable four ways

| Action | Does |
|---|---|
| **Send selection** | Presses Ctrl/Cmd+C in the focused app (same `enigo` code as paste), waits for the clipboard to change, sends it. Nothing selected ⇒ sends the current clipboard. Shows "Sent to iPhone". |
| **Copy latest from phone** | Puts the newest clip received from a phone on the system clipboard. Shows "Copied from iPhone". |

| Entry point | How | Platforms |
|---|---|---|
| **Global shortcut** | Two new `GlobalShortcutAction` variants: `SendSelection` (default Control+Alt+S, i.e. ⌃⌥S on macOS) and `CopyLatestFromPhone` (default Control+Alt+G), rebindable in Preferences like the existing two. This is the main entry point, the desktop equivalent of the phone's Action Button. | all |
| **CLI** | `mexboard send [text]` (text, else stdin, else clipboard) and `mexboard copy-latest`. They go through the running app via `single-instance`, like `paste-next`. Wayland users bind them in system settings; macOS users can call them from Raycast, Alfred or Shortcuts; Windows users from AutoHotkey or PowerToys. | all |
| **Tray menu** | "Send clipboard to phone", "Copy latest from phone", then the last 3 received clips (click = copy). | all |
| **Share / context menu** | See 9.4. | per OS |

### 9.4 Share menus

| OS | What's possible | Plan |
|---|---|---|
| **macOS** | **Services menu**: select text in any app → right-click → Services → **Send to Mexboard**. Declared with `NSServices` in `Info.plist` plus a small service provider registered at launch (Objective-C via `objc2`). Works in almost every app. A full share-sheet extension needs a separate app-extension target, so that comes later, if at all. | Phase B |
| **Windows** | The Windows Share target needs package identity (MSIX). Mexboard ships NSIS/MSI, so it can't appear there. Explorer's "Send to" only takes files. | Rely on the shortcut, CLI and tray. Revisit if we ever ship MSIX. |
| **Linux** | There's no system-wide share menu. `.desktop` file **Actions** add "Send clipboard" and "Copy latest" to the app's launcher right-click menu in GNOME and KDE. | Phase B |

### 9.5 Receiving on desktop

- **Notification on receive:** "Clip from iPhone · github.com/…", with a **Copy** button on macOS and Windows. Linux gets a plain notification; clicking it copies. It follows the same **Show clip in notifications** setting as the phone.
- An optional **Auto-copy clips from my phone** setting, off by default: writing the desktop clipboard behind the user's back is more surprising on a computer than on a phone.

### 9.6 Prerequisites

1. **Plan screen:** Sync shows "Pricing and plans" only when the user has *no* subscription. Once everyone has the free plan, free users would never see an upgrade. Change it to show the plan's name and an **Upgrade** button when on Free. **This must ship before `POLAR_FREE_PRODUCT_ID` is set on the server.**
2. **Sync protocol:** move to `/ws?deviceId=…&protocol=json` and register via `PUT /api/devices`, so phones can say "from MacBook" and the desktop gets the catch-up backlog after sleep.

## 10. Phasing

| Phase | Ships | Native code |
|---|---|---|
| **A** | Quick actions, share sheet, `mexboard://` deep links, `POST /api/clips` | config plugins only (+ share extension) |
| **B** | App Intents + two ready-made Shortcuts (iOS); Quick Settings tiles + text-selection menu (Android); Android background "Copy" notification action; `GET /api/clips/latest` | Swift intents, Kotlin module |
| **C** | Home/Lock-Screen widgets (both), iOS 18 controls, widget refresh from push | widget extension |

Desktop, alongside:

| Phase | Ships |
|---|---|
| **A** | Plan screen with Upgrade (9.6.1), JSON protocol + device registration (9.6.2), the "when to send" setting and secret-copy skipping (9.2) |
| **B** | Send selection and Copy latest from phone, via shortcut, CLI and tray (9.3); macOS Services and Linux `.desktop` actions (9.4); notifications on receive (9.5) |

Phase B is where it gets genuinely fast (one press, no screen) on both platforms, so I'd move to it as soon as A ships.

## 11. Decisions

1. **Plan:** quick access needs sync, and sync needs an account, so it follows the subscription like sync does. Every account gets one: there is a **free plan** in the subscription, so a free subscriber gets quick access too. Signed out, the shortcuts, tiles and widgets show "Sign in to Mexboard" and open the sign-in screen.
2. **OS versions:** widgets need iOS 17+, Control Center controls iOS 18+. Older iOS gets quick actions, the share sheet and Shortcuts.
3. **Widget privacy:** widgets show clip text only when **Show clip in notifications** is on; otherwise "New clip from Workstation · tap to copy". Secrets are always masked.

4. **Desktop:** gets the same quick send/copy, through a global shortcut, CLI, tray and share menus where the OS has one (§9).
5. **Free plan:** the server now gives every new user a $0 Polar subscription, and a script covers existing users. Upgrading replaces it; when a paid plan ends, the user goes back to Free (`mexboard.com/apps/hono/README.md` → *Free plan*).

## 12. Open questions

1. Should "Send selection" go to every device, or should the shortcut pick the most recently active phone? Today the server sends every clip to all of the user's devices.
