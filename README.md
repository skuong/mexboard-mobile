# Mexboard Mobile

The phone companion to [Mexboard](https://github.com/skuong/mexboard), the desktop clipboard manager.
Clips you copy on your desktop arrive here and land on the phone's clipboard, ready to paste.
You can also send text from the phone to your desktop.

Built with Expo (SDK 56), Expo Router, NativeWind and better-auth.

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

1. After you sign in, the app checks your plan (sync is a paid feature, as on desktop).
2. While the app is on screen it keeps a WebSocket open to `/ws/:userId` on the server,
   which relays text between all of your connected devices.
3. A clip that arrives is saved to local history (SQLite) and, if **Auto-copy** is on,
   written to the system clipboard with a haptic tap and a toast.
4. **Send** writes text to the same socket, so your desktop receives it.

The socket closes when the app goes to the background, because iOS and Android suspend it anyway.
Receiving clips while the app is closed needs push notifications from the server;
see [docs/design-plan.md](docs/design-plan.md).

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
    send/              Sending clips
    settings/          Settings store and rows
    subscription/      Polar plan check
    sync/              WebSocket connection and status
    toast/             In-app notices
  theme/               Black & white color tokens
  global.css           The same tokens as Tailwind theme variables
```

The design is in [docs/design](docs/design).
