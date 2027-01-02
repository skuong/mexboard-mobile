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
| `pnpm test` | Unit tests |
| `pnpm write-license-notices` | Updates the open source notices that the app shows. Run it after you add or update a package |

## Using it without an account

The app opens without signing in. Someone signed out can save what they copied, and search, copy,
pin and delete those clips, all on the phone. Sending and receiving need an account.

- Sign-in comes up when someone sends. The sign-in screen opens over the Send sheet and leaves by
  itself (`components/app-stack.tsx`), so the text and files are still there. They are also kept on
  the phone for a day, in case it closes the app while the person looks for the emailed link.
- Each clip and received file remembers the account that was signed in when it was added
  (`account_id`, null for clips that belong to the phone). Other accounts don't see it.
- Clips saved signed out stay on the phone after signing in. Nothing sends them but their own
  **Send** button.
- Signing out takes the phone off the account's devices and asks what to do with the clips. Kept
  clips belong to the phone from then on, so whoever uses it sees them. Received files are hidden
  until the account signs in again. The other choice deletes every clip in the Inbox and the files.
- The trash button beside another device in **Devices** removes it. The server signs it out, and the
  phone can make a new encryption key right after. What is already on that device stays there.
- A phone that another device removed signs out and says so. Its clips are hidden, not kept, since it
  may be lost. They are also hidden when a session ends by itself.
- **Delete account** in Settings deletes the whole account with a code sent to its address
  (`features/account-deletion`). The clips stay in the Inbox unless the person chooses otherwise, and
  received files they haven't saved are deleted. A phone that hears that the account was deleted elsewhere
  signs out and keeps its clips.
- `SignedInServices` runs everything that needs a session, once for each account.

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
5. **Send files** encrypts photos and files on the phone and uploads them for your other devices.
   On Android 9 and later the upload carries on after you leave the app, with a notification.
   Files go straight between the phone and a computer on the same network, in both
   directions: the two agree on it in sealed relay messages, the phone connects to the
   computer, and the server takes over when that fails. Receiving this way needs the app open.
   Android's Quick Settings can have a tile each for sending the clipboard and sending files.
6. While the app is closed, the server sends a push notification instead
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

## Versions and releases

`package.json` holds the version. `app.config.ts` passes it to the app, with an Android version code
taken from the commit's time, so the build of a newer commit installs over an older one.
Settings shows the version, which also names the APK:

| Build | Version | Where to get it |
| --- | --- | --- |
| A release | `1.1.0` | [Releases](https://github.com/skuong/mexboard-mobile/releases) |
| A commit after it | `1.1.0+f30746a` | The commit's **Build Android APK** run, under Artifacts |

Releases work as in the desktop app, from [Conventional Commits](https://www.conventionalcommits.org/)
on `main`: `feat:` raises 1.1.0 to 1.2.0, `fix:` and `perf:` to 1.1.1, and a `BREAKING CHANGE:` to 2.0.0.
Other types, such as `docs:` and `refactor:`, don't need a release.

1. A push to `main` opens or updates a pull request named `chore(release): …` with the next version
   and its changelog.
2. Merging it runs the tests, builds the APK and publishes the GitHub release with the APK attached.

This needs **Allow GitHub Actions to create and approve pull requests** to be on in the repository's
Actions settings.

APKs are signed with the debug key from Expo's Android template. The APK workflow fails if that key
changes, because Android would then refuse the APK as an update.

## Project layout

```
config/                The version name and code that app.config.ts gives a build
scripts/release/       What the Release workflow runs to plan and prepare a release
modules/
  quick-send/          Android code for the Quick Settings tiles and background and direct uploads
  mexboard-zstd/       zstd compression for sent files, on Android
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
    file-transfers/    Sending and receiving encrypted files
    notifications/     Push notifications and the Copy action
    quick-send/        Settings for the Quick Settings tiles
    send/              The Send sheet, for text and files
    settings/          Settings store and rows
    subscription/      Polar plan check
    sync/              WebSocket connection and status
    toast/             In-app notices
  theme/               Black & white color tokens
  global.css           The same tokens as Tailwind theme variables
```

The design is in [docs/design](docs/design).
