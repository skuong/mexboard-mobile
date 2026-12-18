# Mexboard Mobile

The phone companion to [Mexboard](https://github.com/skuong/mexboard), the desktop clipboard manager.
Clips you copy on your desktop arrive here and land on the phone's clipboard, ready to paste.
You can also send text from the phone to your desktop.

Built with Expo (SDK 58), Expo Router, NativeWind and better-auth.

## Getting started

```bash
pnpm install
cp .env.example .env   # point it at your Mexboard server
pnpm ios               # or: pnpm android
```

The app uses native modules (SQLite, haptics, the iOS paste button), so it needs a
[development build](https://docs.expo.dev/develop/development-builds/introduction/) rather than Expo Go.
`pnpm web` runs a browser preview.

| Script | What it does |
| --- | --- |
| `pnpm lint` / `pnpm lint:fix` | Biome lint and format check |
| `pnpm typecheck` | TypeScript |

## How syncing works

The server side lives in [skuong/mexboard.com](https://github.com/skuong/mexboard.com) (`apps/hono`);
its README documents the API.

1. After you sign in, the app checks your plan. Sync is free: every account gets the Free plan,
   and the paid Focus plan has the same features. The app then registers this phone with
   `PUT /api/devices/:deviceId`. The device id is random and created once per install.
2. While the app is on screen it keeps a WebSocket open to `/ws?deviceId=…&protocol=json`.
   It only receives clips sent while it's connected: it doesn't ask for the ones it missed.
3. A clip that arrives is saved to local history (SQLite) and, if **Auto-copy** is on,
   written to the system clipboard with a haptic tap and a toast naming the sender.
4. **Send** passes a clip to your other devices over the same socket.
5. While the app is closed, the server sends a push notification instead
   (turn on **Notify when the app is closed** in Settings). Tapping it, or its **Copy** button,
   opens the app, fetches the clip from `GET /api/clips` and copies it.
   Notifications only show the clip's text if **Show clip in notifications** is on.

### Push notifications setup

Push tokens come from Expo's push service, which needs an EAS project id:
run `eas init` once, which writes `extra.eas.projectId` into `app.json`.
Push notifications only work on real devices, not simulators.

On Android, Expo delivers pushes through Firebase Cloud Messaging (FCM), so it also needs:

1. A Firebase project with an Android app for the package `com.mexboard`.
2. That app's `google-services.json` in the project root. It isn't committed:
   `app.config.ts` adds it to the build when the file is there. For the APK workflow,
   save the file's contents as the `GOOGLE_SERVICES_JSON` repository secret.
3. An FCM V1 service account key from the Firebase project, uploaded to the Expo project
   (expo.dev, under Credentials, or `eas credentials`), so Expo can send through FCM.

## Project layout

```
src/
  app/                 Routes (Expo Router)
    (tabs)/            Inbox and Settings
    clip/[id].tsx      Clip detail sheet
    send.tsx           Send screen
    sign-in.tsx
  components/          Shared UI: Button, TextField, Logo, tabs…
  features/
    auth/              better-auth client and sign-in forms
    clipboard/         Clip model, SQLite history, store, Inbox components
    devices/           Device id and registration with the server
    notifications/     Push notifications and the Copy action
    send/              Sending clips
    settings/          Settings store and rows
    subscription/      Polar plan check
    sync/              WebSocket connection and status
    toast/             In-app notices
  theme/               Black & white color tokens
  global.css           The same tokens as Tailwind theme variables
```

The design is in [docs/design](docs/design).
