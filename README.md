# Tilly Timer

Countdown app for Android and iPhone, built with Expo (React Native, TypeScript).
Made by East Coast Digital Industries Pty Ltd.

## Where we're up to

| Stage | What | Status |
| --- | --- | --- |
| 1 | Project setup, app icon, splash screen | Done |
| 2 | Countdown list, add/edit/delete, detail with live ticker, welcome screens, settings, paywall (no real payments yet) | Done, ready to test |
| 3 | Notifications (on the day and the day before) | Next |
| 4 | Home Screen widgets | |
| 5 | Real purchases with RevenueCat | |
| 6 | Polish, alternative app icons | |

Settings has a **"Pretend I have Pro"** switch so you can test both versions. It will be removed before launch.

## Try it on your phone (Expo Go)

You need: a computer with Node.js installed (nodejs.org, the LTS button), and the free **Expo Go** app on your phone (Google Play or App Store). Your phone and computer must be on the same Wi-Fi.

1. On this GitHub page, click the green **Code** button, then **Download ZIP**. Unzip it (right-click the file, then **Extract All** on Windows, or double-click on Mac).
2. Open a terminal in that folder:
   - Windows: open the unzipped folder, click the address bar at the top, type `cmd` and press Enter.
   - Mac: open **Terminal**, type `cd ` (with a space), drag the folder onto the Terminal window, and press Enter.
3. Type `npm install` and press Enter. Wait until it finishes (a minute or two).
4. Type `npx expo start` and press Enter. A QR code appears.
5. Android: open Expo Go and tap **Scan QR code**. iPhone: open the Camera app and point it at the QR code, then tap the banner.

To stop, press `Ctrl` + `C` in the terminal.

## For developers

```bash
npm install
npx expo start       # dev server
npx tsc --noEmit     # typecheck
```

Code lives in `src/`: screens in `src/app` (Expo Router), shared code in `src/lib` and `src/components`.
All data is stored on the device with AsyncStorage. No servers, accounts or tracking.
