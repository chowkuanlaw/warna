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
middleware.js           the access gate and its splash screen
package.json            one dependency for the gate (@vercel/functions)
```

## On a phone

- Open the site and choose **Add to Home Screen** (Safari: Share menu; Chrome: ⋮ menu). It then opens full screen like an app and works offline.
- **Export** opens the phone's share sheet, so you can tap *Save Image* to put the photo in Photos. On a computer it downloads the file.

## Access code

WARNA is private. Every visitor first sees the splash screen ("Sparks") and has to enter the access code. The code is **COLORFUL**, and it works in upper or lower case.

- The code is checked on Vercel's server by `middleware.js`, before any of the app is sent. It never appears in a file a visitor downloads.
- A correct code sets a secure cookie, so the visitor isn't asked again on that browser for a year. After a wrong code there is a short pause before the next try.
- **Change the code:** add an environment variable `WARNA_ACCESS_CODE` in Vercel (Project → Settings → Environment Variables), then redeploy. Everyone has to enter the new code.
- **Sign out on a device:** open `/__lock`.
- **Switch the splash design:** change `GATE_STYLE` in `middleware.js` to `'spectrum'` (the colour-ring design).
- **Still public:** link previews (`og.png`), the app icons, the install settings (manifest) and the splash images (`public/gate/`) stay viewable without the code.

Deploying needs `npm install` (Vercel does this automatically) for the one dependency, `@vercel/functions`.

## Camera

On a phone, WARNA opens on the camera. Each shot goes straight into your WARNA library, then a sheet asks you to choose:
- **Edit photo**: opens the shot in the editor. A selfie opens on the Face tool.
- **Keep shooting**: goes back to the camera for the next shot.

The camera has:
- front/back switch, and flash/torch and zoom (chips or pinch) on phones that allow them
- a rule-of-thirds grid and a 3 s / 10 s timer
- a gallery button and a last-shot thumbnail
- **Save the original to my phone**, which uses the share sheet

The rear camera shoots at full resolution where the browser allows it. On a computer, use **Take a photo** on the welcome screen or the camera button in the top bar.

## Face retouch

Open the **Face** tool (Simple), or the **Face retouch** section under Develop (Pro).

- **Auto**: finds the skin, smooths and evens it, and removes blemishes in one tap.
- **Smooth skin**: takes out mid-scale unevenness and keeps the pores, so skin doesn't look plastic.
- **Fade spots**: lightens freckles and small dark marks.
- **Even tone**: takes out redness and blotches.
- **Find blemishes** (Gentle / Normal / Thorough): places a heal spot on each pimple or spot it finds. They are ordinary heal spots: move one, or tap it to bring the original back.
- **Remove**: tap a spot to heal it. Drag along a scar, a scratch or a stray hair to heal a line.
- **Brushes**: Teeth (whiter), Eyes (brighter and sharper), Under-eye (lifts dark circles) and Soften (for skin the finder missed).

Everything stays editable: the skin is one mask called *Face retouch*, and each brush keeps its own mask.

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
