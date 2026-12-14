# WARNA – Photo editor

*Make it pop. Keep it yours.* A Chow Kuan project, made in Malaysia.

WARNA is a photo editor that runs entirely in the browser. It has looks, a tone curve, colour tools, masks and RAW decoding. Photos never leave the device, and there is no server code.

## Deploy to Vercel

The site is fully static, with no build step and no environment variables.

**Option A – Vercel dashboard**
1. Push this folder to a GitHub repo.
2. In Vercel: **Add New → Project → Import** the repo.
3. Set **Framework Preset** to *Other*. Leave the Build Command empty. `vercel.json` already sets the output directory to `public`.
4. Click **Deploy**.

**Option B – Vercel CLI**
```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production
```

**Option C – Vercel Drop:** drag this folder onto vercel.com/new.

## What's inside

```
public/
  index.html            the whole app (UI + GPU engine + sample photos)
  lib/flashraw/         RAW decoder (WebAssembly, MIT licence), loaded only when a RAW file is opened
  icons/                app icon, favicon, Apple touch icon
  manifest.webmanifest  install to home screen (Android / iPhone / desktop)
  sw.js                 offline support after the first visit
  og.png                link preview image (WhatsApp, Telegram, social)
vercel.json             output dir, wasm content type, caching headers
```

## On a phone

- Open the site and choose **Add to Home Screen** (Safari: Share menu; Chrome: ⋮ menu). It then opens full screen like an app and works offline.
- **Export** opens the phone's share sheet, so you can tap *Save Image* to put the photo in Photos. On a computer it downloads the file.

## Changing the brand later

| What | Where |
|---|---|
| App name in dialogs, exports, file names | `const APP_NAME = 'Warna'` in `index.html` |
| Header wordmark | `<div class="brand">` in `index.html` |
| Colours and fonts | the `/* ===== WARNA ===== */` CSS block in `index.html` (`--acc` is the red) |
| Welcome screen text and byline | `function showInvite()` in `index.html` |
| Install name and colours | `manifest.webmanifest` |

## Sample photos

The five built-in sample photos were all taken in Malaysia. They come from Unsplash under the [Unsplash License](https://unsplash.com/license), and they are embedded in `index.html` (`SAMPLE_JPG`).

| In the app | Photo | Photographer |
|---|---|---|
| Claypot (welcome photo) | [Claypot hawker, Kuala Lumpur](https://unsplash.com/photos/FiPot-1rsZw) | Ash Edmonds |
| Wau maker | [Wau builder, Kraft Festival Johor](https://unsplash.com/photos/dQW3G4_oaUk) | NHN |
| KLCC | [Petronas Twin Towers](https://unsplash.com/photos/kxEvTRN0dSk) | Alex Azabache |
| Cameron Highlands | [Tea plantation at dusk](https://unsplash.com/photos/UAKWw2xb5iM) | Yves Cedric Schulze |
| Langkawi | [Sunrise at Cenang Beach](https://unsplash.com/photos/dIArrAUjQV0) | Izuddin Helmi Adnan |
