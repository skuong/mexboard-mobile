# Mexboard Mobile: Design Plan

Status: draft · Dec 2026

## 1. What the app is

Mexboard Mobile is the phone companion to the Mexboard desktop clipboard manager
(`skuong/mexboard`, Tauri). It connects to the same sync backend
(`skuong/mexboard.com` → `apps/hono`, a Cloudflare Worker with a per-user Durable
Object) and:

1. **Now:** receives clipboard items sent from desktop, puts them on the phone's
   system clipboard when the OS allows it, and otherwise makes copying a single tap.
2. **Later:** sends clipboard items from the phone to the user's other devices.

Design rule: **the phone is an inbox, not a second desktop.** Opening the app
should show the newest item, already copied or one tap from copied.

---

## 2. What exists today

| Area | Mobile (`mexboard-mobile`) | Server (`mexboard.com/apps/hono`) | Desktop (`mexboard`) |
|---|---|---|---|
| Auth | better-auth Expo client, magic link + email/password, SecureStore | better-auth with `expo()`, `bearer()`, `magicLink()`, `tauri()` | magic link, bearer token |
| Billing | Polar `customer.state()` hooks | Polar plugin | Sync shown only with an active subscription |
| Sync | none (only a local `addClipboardListener` demo in `src/app/index.tsx`) | `GET /ws/:id` → `ClipboardWebSocketDurableObject`, which forwards each raw message to every other socket of that user | `connect_websocket` sends and receives **raw text frames**, and saves what it receives to history |
| UI | Expo starter leftovers (blue splash `#208AEF`, `ThemedText`, demo tabs), NativeWind 5, lucide icons | none | shadcn, light and dark |

Gaps that shape this plan:

- The wire format is plain text with no id, type, sender or timestamp, so there is
  nothing to dedupe on, no way to show "from MacBook", and no room for images.
- The server only relays to sockets that are open at that moment. A phone in a
  pocket has no socket, so the item is lost. **Push and a short server-side
  buffer are required.**
- **Security bug (server):** `/ws/:id` takes the user id from the URL and never
  checks it against the session, so any signed-in user can join another user's
  Durable Object by guessing their id. Use `session.user.id` and drop the param
  (see §7.1).

---

## 3. What the OS allows: when can we auto-copy?

This decides the UX, so it comes first.

| Situation | iOS | Android |
|---|---|---|
| App in foreground, item arrives on the WebSocket | ✅ `Clipboard.setStringAsync` works | ✅ works (Android 13+ shows the system "Copied" toast) |
| App in background or killed, push arrives | ❌ The app isn't running. A Notification Service Extension can run briefly, but writing the pasteboard from it isn't a documented capability. Don't rely on it. | ⚠️ A data-only FCM message can run a headless JS task, and writing the clipboard from the background is allowed (only *reading* is restricted since Android 10). **Spike to confirm** on Android 13 to 15. |
| User taps the notification's **Copy** action | ✅ Launches or resumes the app, which copies on launch. A background action (no foreground flag) may copy without opening the app: **spike**. | ✅ The action's broadcast or headless task copies directly |
| User opens the app later | ✅ Auto-copy the newest unseen item (if the setting is on), then show a "Copied" toast | ✅ same |
| Reading the phone's clipboard to *send* it | ⚠️ `getStringAsync` triggers the "Allow paste" prompt. Use the native **`ClipboardPasteButton`** (expo-clipboard, iOS 16+), which reads without a prompt. | ⚠️ Readable only while focused. Fine in the foreground. |

**Resulting UX rules**

1. **Foreground:** copy immediately, play haptics and an in-app toast
   ("Copied from MacBook · Undo").
2. **Background:** push notification titled *"New clip from MacBook"* with a
   preview (unless it is secret or previews are off) and a **Copy** action.
3. **On open:** if there's an unseen item newer than the last one copied, auto-copy
   it once and show the toast. Never auto-copy older items, so we don't silently
   overwrite what the user copied on the phone in the meantime.
4. **Always a manual path:** every item has a big, obvious Copy control. Auto-copy
   is a convenience and never the only way.

---

## 4. Visual design: black & white

### 4.1 Principles
- **Monochrome, with no accent hue.** Hierarchy comes from contrast, weight, size
  and space. The "accent" is inversion: primary buttons are white on black in dark
  mode and black on white in light mode.
- **Content first.** Clipboard text is the hero, set in monospace and given room.
- **Calm motion.** Short spring animations (Reanimated), haptics on every copy.
- **Follow the system appearance** (light/dark), with a manual override in Settings.

### 4.2 Tokens (`src/constants/theme.ts` → NativeWind CSS variables)

| Token | Dark | Light | Use |
|---|---|---|---|
| `bg` | `#000000` | `#FFFFFF` | screen |
| `surface` | `#0A0A0A` | `#F7F7F7` | cards |
| `surface-2` | `#141414` | `#EFEFEF` | pressed, inputs, sheets |
| `border` | `#1F1F1F` | `#E6E6E6` | hairlines (1px / `StyleSheet.hairlineWidth`) |
| `fg` | `#FFFFFF` | `#000000` | primary text, primary button bg |
| `fg-muted` | `#A3A3A3` | `#6B6B6B` | meta, captions |
| `fg-subtle` | `#525252` | `#A3A3A3` | placeholders, disabled |
| `on-fg` | `#000000` | `#FFFFFF` | text on primary button |

States without colour: *connected* is a filled dot, *connecting* a pulsing ring,
*offline* a hollow dot. Errors use an icon plus bold text on `surface-2`, with no
red. (If you later want one exception, allow red for destructive confirms only.)

**Type** (system: SF Pro / Roboto; mono: `ui-monospace` / `monospace`)

| Style | Size/Line | Weight |
|---|---|---|
| Display | 34/40 | 700, tracking −0.5 |
| Title | 22/28 | 600 |
| Body | 16/24 | 400 |
| Label | 14/20 | 500 |
| Caption | 12/16 | 500, `fg-muted` |
| Clip (mono) | 15/22 | 400 |

**Spacing:** 4-pt grid (4, 8, 12, 16, 24, 32, 48). **Radius:** 10 for chips, 16 for
cards, 24 for sheets, full for pills. **Elevation:** none; separate with borders and
`surface` steps.

**Icons:** `lucide-react-native` (already installed), 20px, stroke 1.75.

### 4.3 Housekeeping
- Replace the starter blue splash and adaptive-icon background (`#208AEF`,
  `#E6F4FE` in `app.json`) with black and a white Mexboard mark.
- Remove the starter components (`animated-icon*`, `hint-row`, `web-badge`,
  `app-tabs.web.tsx` "Expo Starter").
- Pick one styling approach. NativeWind is already in use on screens, so move
  theme tokens into CSS variables and retire `ThemedText` / `ThemedView`.

---

## 5. Information architecture

```
(onboarding)            ← shown until signed in + notifications decided
  welcome → sign-in → notifications → done
(tabs)
  Inbox      (index)    ← newest item + history
  Devices               ← cloud-connected devices (+ LAN discovery later)
  Settings
modals / sheets
  clip/[id]             ← detail
  send                  ← compose (phase 4)
```

Native tabs (`expo-router/unstable-native-tabs`, already used) with three items:
**Inbox**, **Devices**, **Settings**. The sign-in form moves out of Settings into
onboarding. Settings keeps the account card and sign-out.

---

## 6. Screens

### 6.1 Onboarding
1. **Welcome:** large wordmark, one line ("Your desktop clipboard, in your
   pocket."), a primary *Continue* button.
2. **Sign in:** magic link first (one email field and *Send link*), with an
   "Use password instead" text button that reveals the existing email/password form.
   After the link is sent, show a "Check your inbox" state with *Open Mail* and
   *Resend (30s)*.
3. **Notifications:** explain the value before the OS prompt: "Get clips from your
   desktop even when Mexboard is closed." Offer *Allow* and *Not now*.
4. **Plan gate:** if `customer.state()` has no active subscription, show a short
   plan card. Sync is free (every account gets the Free plan; Focus is the paid plan
   for supporting development). *Manage on web* opens
   the Polar portal in `expo-web-browser`.

### 6.2 Inbox (home)

```
┌──────────────────────────────┐
│ Inbox                ● Live  │  ← status pill (tap: details / reconnect)
│                              │
│ ┌──────────────────────────┐ │
│ │ LATEST · MacBook · now   │ │  ← hero card
│ │                          │ │
│ │ npm run build && wrangl… │ │  mono, up to 6 lines
│ │ er deploy --env prod     │ │
│ │                          │ │
│ │ [ ✓ Copied ]   [Share]   │ │  primary button: Copy → Copied ✓
│ └──────────────────────────┘ │
│                              │
│ Earlier                      │
│ ┌──────────────────────────┐ │
│ │ https://github.com/sku…  │ │  link icon
│ │ MacBook · 4m        [⧉]  │ │
│ ├──────────────────────────┤ │
│ │ ••••••••••  Secret       │ │  masked, tap to reveal (Face ID)
│ │ Desktop · 1h        [⧉]  │ │
│ ├──────────────────────────┤ │
│ │ ■ #0F172A               │ │  colour swatch (mono UI, real swatch)
│ └──────────────────────────┘ │
│                    ( + Send )│  ← phase 4 FAB
└──────────────────────────────┘
```

- **Hero card:** the newest item. Its primary button reads *Copy*, becomes
  *Copied ✓* when it matches what the app last wrote, and goes back to *Copy*
  after the user copies something else.
- **History list** (FlashList or `FlatList`): tap a row to copy (haptic + toast).
  The trailing ⧉ icon is a visible affordance for the same action. Long-press opens a
  context menu: Copy, Share, Pin, Open link (for URLs), Delete. Swipe left to
  delete, swipe right to pin.
- **Kind detection** (mirrors desktop flags): plain text, URL, colour
  (`is_color`), secret (`is_secret` → masked, never in notifications), image (phase 3).
- **Search:** pull down to reveal a search field (native header search bar on iOS).
- **Empty state:** an illustration-free mono glyph and the text "Copy something on
  your desktop. It'll appear here." with a *How to connect* link.
- **Offline banner:** a thin `surface-2` bar ("Offline · showing saved clips")
  that never blocks the list.

### 6.3 Clip detail (sheet, `clip/[id]`)
Full scrollable mono text, selectable. Meta: source device, time, size and
character count. Actions: Copy (primary), Share, Pin, Delete. URLs get an
*Open*, colours get a large swatch with HEX/RGB/HSL chips to copy each format
(like desktop's colour format menu).

### 6.4 In-app receive feedback
A toast slides in from the top: **"Copied from MacBook"** plus *Undo*, which
restores the previous clipboard text we saved before overwriting. Light haptic.
If auto-copy is off, the toast reads "New clip from MacBook" with a *Copy*
button.

### 6.5 Devices
A list of the user's devices (from the server device registry, §7.3): name,
platform icon, *Online* / *Last seen 2h ago*, and "This device". Tap one to rename
it or remove it (revoking its push token and session). Later: LAN-discovered
desktops (`react-native-zeroconf`, which the earlier `discover` screen used) and a
per-device "receive from" toggle.

### 6.6 Settings
- **Account:** avatar or initial, email, plan badge, *Manage subscription*, *Sign out*.
- **Receiving:** *Auto-copy incoming clips* (on), *Auto-copy on open* (on),
  *Notifications* (opens system settings if denied), *Show content in
  notifications* (off by default for privacy), *Haptics*.
- **History:** keep it for 1 day, 7 days, 30 days or forever. *Clear history*.
- **Appearance:** System, Light or Dark.
- **About:** version, privacy, desktop download link.

### 6.7 Send (phase 4)
- **Compose sheet:** a large mono text area pre-filled by a native
  `ClipboardPasteButton` ("Paste from phone"), with target chips (All devices /
  specific ones) and a *Send* primary button.
- **Share extension / Android share target:** "Send to Mexboard" from any app.
  This is the lowest-friction way to send.
- **Quick actions:** a home-screen long-press "Send clipboard", and later an iOS
  widget or Control Center control.
- Sent items appear in the Inbox with an "↑ Sent" marker so history is one
  timeline.

---

## 7. Sync architecture

### 7.1 Server changes (`mexboard.com/apps/hono`)

1. **Fix auth scoping:** `app.get("/ws", requireAuth, …)` and
   `getByName(ctx.var.session.user.id)`. Keep `/ws/:id` temporarily for the
   current desktop build, but return 403 when `:id !== session.user.id`.
2. **Identify the socket:** pass `?deviceId=` when upgrading and tag it with
   `ctx.acceptWebSocket(server, [deviceId])`. Then the DO can tell which devices
   are online (`getWebSockets(tag)`) and skip pushing to them.
3. **Message envelope** (JSON, versioned). Keep accepting raw text from old
   desktop builds and wrap it on the server:

   ```ts
   type ClipMessage = {
     v: 1
     type: "clip"
     id: string            // ULID, sender-generated, used to dedupe
     kind: "text" | "url" | "color" | "image"
     content: string       // text; for images, an R2 key (phase 3)
     secret?: boolean
     from: { deviceId: string; name: string; platform: "linux"|"windows"|"macos"|"ios"|"android" }
     createdAt: number     // ms epoch
     to?: string[]         // target deviceIds; omitted = all
   }
   type Ack = { v: 1; type: "ack"; id: string }
   type Hello = { v: 1; type: "hello"; since?: number } // client asks for missed clips
   ```
4. **Short buffer in the DO's SQLite storage:** keep the last 50 clips or 24h,
   whichever is less, so a phone that was offline gets what it missed. On `hello`,
   reply with the clips after `since`. Also expose
   `GET /api/clips?since=` for the push-tap path, so the app needn't wait for the
   socket.
5. **Push fan-out:** after broadcasting, for each registered device of the user
   with no live socket, send a push. Use the **Expo Push API** first (one
   HTTP call, covers APNs and FCM), behind an interface so we can switch to direct
   FCM/APNs later. Payload: `{ clipId }` plus a preview only if the clip isn't
   secret, the user allows previews and it fits within ~3.5 KB. Otherwise the app
   fetches the content by id.
6. **Heartbeat:** `setWebSocketAutoResponse("ping","pong")` so idle sockets stay
   cheap (hibernation) and clients can detect dead connections.

### 7.2 Mobile auth for the socket
React Native's `WebSocket(url, protocols, { headers })` accepts headers. Send
`Cookie: authClient.getCookie()` (Expo plugin) or
`Authorization: Bearer <token>` (the server has `bearer()`). Same as desktop.

### 7.3 Device registry (D1, new table)
`device(id, user_id, name, platform, push_token, app_version, last_seen_at, created_at)`.
`POST /api/devices` registers or updates on sign-in and push-token refresh.
`GET /api/devices` lists them. `DELETE /api/devices/:id` removes one. Desktop should
register too, so Devices shows the whole ecosystem.

### 7.4 Mobile client modules

```
src/features/
  sync/
    lib/protocol.ts          zod schemas for ClipMessage/Ack/Hello (share with server later via a package)
    lib/socket.ts            reconnecting WS: exp. backoff (1s→30s, jitter), ping every 25s,
                             pauses on AppState 'background', reconnects on 'active' + network regain
    hooks/use-sync-status.ts 'live' | 'connecting' | 'offline' | 'signed-out' | 'no-plan'
  clipboard/
    db/                      expo-sqlite + drizzle (same ORM as server/desktop): clips table
    lib/copy-service.ts      single entry point: copy(clip) → saves previous clipboard for Undo,
                             writes system clipboard, marks lastCopiedId, haptic
    lib/auto-copy.ts         rules from §3 (foreground / on-open / never older)
    components/…             HeroClipCard, ClipRow, ClipDetailSheet, CopyButton, KindIcon
  notifications/
    lib/register.ts          expo-notifications permission + token → POST /api/devices
    lib/categories.ts        'clip' category with actions: Copy, (iOS) Open
    lib/background-task.ts   expo-task-manager task: on data push / action → fetch clip → copy (Android)
  devices/ …
```

State: local SQLite is the source of truth for history. A tiny store (zustand or
`useSyncExternalStore`) holds connection status and "last copied". TanStack Query
handles REST calls (`/api/clips`, `/api/devices`, Polar).

### 7.5 Data flow

```
Desktop copy ──WS──▶ Durable Object ──▶ buffer (SQLite, 24h)
                        │
                        ├─▶ live sockets (phone in foreground) ──▶ save ▶ auto-copy ▶ toast
                        └─▶ Expo Push (devices offline) ──▶ notification [Copy]
                                                   tap ▶ GET /api/clips/:id ▶ save ▶ copy
```

---

## 8. Privacy & security
- Secret clips (`is_secret` on desktop) are never shown in notification text,
  are masked in lists, and need Face ID or a passcode to reveal
  (`expo-local-authentication`).
- Notification previews are **off** by default.
- Server buffer is short-lived (24h) and capped. Document this in the privacy page.
- **Later:** end-to-end encryption, with a per-user key on each device exchanged
  via QR pairing, so the server only ever relays ciphertext. Design the envelope
  so `content` can be ciphertext (`enc: "v1"` field) without a protocol break.
- Fix the `/ws/:id` authorization bug before shipping mobile.

---

## 9. Accessibility & quality bar
- Every icon-only button gets an `accessibilityLabel`. Copy announces "Copied".
- Dynamic Type / font scaling supported, so cards grow and never truncate controls.
- Tap targets ≥ 44pt. Contrast is trivially AAA in pure black/white. Check
  `fg-muted` on `surface` stays ≥ 4.5:1 (`#A3A3A3` on `#0A0A0A` ≈ 8:1 ✓;
  `#6B6B6B` on `#F7F7F7` ≈ 5:1 ✓).
- Respect Reduce Motion (disable spring and pulse animations).

---

## 10. Roadmap

| Phase | Scope | Done when |
|---|---|---|
| **0. Foundation** | Tokens and theme, remove starter code, splash and icon, base components (Button, Card, Pill, Toast, Sheet, ListRow), onboarding and tabs shell | App looks like Mexboard in light and dark |
| **1. Receive (foreground)** | Server: auth fix, `/ws`, envelope, device tag, buffer and `hello`. Mobile: socket client, SQLite history, Inbox, detail sheet, auto-copy and Undo, status pill | Desktop copy → phone (app open) auto-copies in < 1s |
| **2. Receive (background)** | Device registry, Expo push fan-out, notification category with Copy, `GET /api/clips`, auto-copy on open, Android headless copy spike, iOS background-action spike | Phone locked → notification → one tap and it's on the clipboard |
| **3. Richer items** | Images (R2 + `expo-image`, `Clipboard.setImageAsync`), colours, secrets with biometric reveal, search, pin, retention settings | Parity with desktop's main item kinds |
| **4. Send** | Compose sheet with `ClipboardPasteButton`, share extension / share intent, targets, desktop handles the envelope | Phone → desktop works both ways |
| **5. Extras** | LAN direct mode (zeroconf), widgets and controls, E2E encryption | — |

---

## 11. Open questions
1. **Push provider:** Expo Push (simplest, recommended to start) or FCM/APNs
   directly (no Expo dependency, needed if you leave EAS)?
2. **Free tier:** decided: sync is free for everyone, and the paid Focus plan has
   the same features.
3. **Server buffer:** is 24h / 50 items acceptable, or do you want zero
   server-side retention (live and push-payload only)?
4. **E2E encryption:** needed before launch or later?
5. **Desktop protocol upgrade:** OK to change desktop to send the JSON envelope
   (the server keeps accepting raw text during the transition)?
