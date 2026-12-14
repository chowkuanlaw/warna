// WARNA access gate (Vercel Routing Middleware).
// Every request for the app passes through here before it is served. Without the access cookie the visitor gets the
// splash screen with the code field instead of the app; the app's files are never sent. The code is checked here, on
// the server, so it never appears in anything the browser downloads.
//
// Change the code: set WARNA_ACCESS_CODE in the Vercel project's environment variables (Settings > Environment
// Variables), then redeploy. Changing it signs everyone out. Without the variable the code is COLORFUL.
// Change the splash design: GATE_STYLE below, 'sparks' (the claypot photo) or 'spectrum' (the colour ring).
import { next } from '@vercel/functions';

export const config = {
  // public without the code: what link previews, the home-screen icon and the splash screen itself need
  matcher: ['/((?!icons/|og\\.png|manifest\\.webmanifest|gate/|favicon\\.ico).*)'],
};

const GATE_STYLE = 'sparks';
const COOKIE = 'warna_gate';
const YEAR = 60 * 60 * 24 * 365;

const codeOf = () => String(process.env.WARNA_ACCESS_CODE || 'COLORFUL');
const norm = s => String(s || '').normalize('NFKC').replace(/\s+/g, '').toUpperCase();

async function tokenFor(code) {
  const data = new TextEncoder().encode('warna-gate|v1|' + norm(code) + '|' + (process.env.WARNA_GATE_SALT || 'warna'));
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(h, b => b.toString(16).padStart(2, '0')).join('');
}
function cookieOf(req, name) {
  const c = req.headers.get('cookie') || '';
  for (const part of c.split(';')) { const i = part.indexOf('='); if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim()); }
  return null;
}
// compare without leaking how much of it matched
function same(a, b) { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const wait = ms => new Promise(r => setTimeout(r, ms));
const NO_STORE = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };

export default async function middleware(request) {
  const url = new URL(request.url), expected = await tokenFor(codeOf());

  if (url.pathname === '/__unlock' && request.method === 'POST') {
    let code = '', viaForm = false;
    const type = request.headers.get('content-type') || '';
    try {
      if (type.includes('application/json')) code = (await request.json()).code;
      else { viaForm = true; code = (await request.formData()).get('code'); }
    } catch (e) { code = ''; }
    const ok = same(await tokenFor(code), expected);
    if (!ok) {
      await wait(700);   // a pause on every wrong code slows down guessing
      return viaForm ? new Response(null, { status: 303, headers: { location: '/?wrong=1', ...NO_STORE } })
                     : new Response(JSON.stringify({ ok: false }), { status: 401, headers: { 'content-type': 'application/json', ...NO_STORE } });
    }
    const set = `${COOKIE}=${expected}; Path=/; Max-Age=${YEAR}; HttpOnly; Secure; SameSite=Lax`;
    return viaForm ? new Response(null, { status: 303, headers: { location: '/', 'set-cookie': set, ...NO_STORE } })
                   : new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'content-type': 'application/json', 'set-cookie': set, ...NO_STORE } });
  }
  if (url.pathname === '/__lock') {
    return new Response(null, { status: 303, headers: { location: '/', 'set-cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`, ...NO_STORE } });
  }

  if (same(cookieOf(request, COOKIE) || '', expected)) return next();

  const dest = request.headers.get('sec-fetch-dest'), accept = request.headers.get('accept') || '';
  if (request.method === 'GET' && (dest === 'document' || (!dest && accept.includes('text/html')))) {
    return new Response(gatePage(url.searchParams.has('wrong')), { status: 401, headers: { 'content-type': 'text/html; charset=utf-8', ...NO_STORE } });
  }
  return new Response('Locked', { status: 401, headers: { 'content-type': 'text/plain', ...NO_STORE } });
}

// ---- the splash screen: two designs, the same form -------------------------------------------------------------------
function gatePage(wrong) {
  const spectrum = GATE_STYLE === 'spectrum';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>WARNA</title>
<meta name="theme-color" content="#000000">
<meta name="robots" content="noindex">
<meta name="description" content="WARNA is a private photo editor. Enter the access code to continue.">
<meta property="og:title" content="WARNA – Photo editor">
<meta property="og:description" content="Make it pop. Keep it yours.">
<meta property="og:image" content="/og.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@400;500;600;700&display=swap">
<style>
:root{--acc:#e5484d;--f:"Space Grotesk",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--d:"Archivo Black","Arial Black",sans-serif}
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:#000;color:#f5f5f5;font-family:var(--f);-webkit-font-smoothing:antialiased;overscroll-behavior:none}
body{min-height:100dvh;display:flex;justify-content:center}
main{position:relative;width:100%;max-width:480px;min-height:100dvh;overflow:hidden;display:flex;flex-direction:column}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
form{display:flex;flex-direction:column;gap:12px;width:100%}
label{font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#ababab}
input{height:54px;border-radius:14px;border:1px solid #3a3a3a;background:#141414;color:#f5f5f5;padding:0 18px;font:600 18px var(--f);letter-spacing:.32em;outline:none;width:100%;-webkit-appearance:none;appearance:none}
input::placeholder{color:#6f6f6f;letter-spacing:.18em}
input:focus{border-color:#8a8a8a}
button{height:54px;border-radius:27px;border:0;background:var(--acc);color:#fff;font:700 16px var(--f);display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer}
button:active{transform:scale(.98)}
button[disabled]{opacity:.6}
.err{min-height:18px;margin:0;font-size:13px;color:#ff7a7e;text-align:center}
.by{margin:4px 0 0;text-align:center;font-size:12px;color:#8a8a8a}
.shake{animation:sh .42s}
@keyframes sh{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.in{animation:in .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes in{from{opacity:0;transform:translateY(14px)}}
/* A: Sparks */
.hero{position:absolute;left:0;right:0;top:0;height:62%;background:url(/gate/spark.jpg) 50% 30%/cover no-repeat}
.hero::after{content:"";position:absolute;left:0;right:0;bottom:0;height:55%;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.75) 55%,#000)}
.sparks .body{position:relative;margin-top:auto;padding:0 24px calc(26px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:12px}
.mark{display:flex;align-items:center;gap:12px}
.mark i{width:14px;height:14px;border-radius:50%;background:var(--acc);box-shadow:0 0 16px rgba(229,72,77,.75);flex:none}
h1{margin:0;font-family:var(--d);font-weight:400;font-size:52px;line-height:1;letter-spacing:.04em}
.tag{margin:0;font-size:18px;font-weight:600}
.sub{margin:0 0 6px;font-size:14px;line-height:1.45;color:#ababab}
/* B: Spectrum */
.spectrum{align-items:center;padding:calc(72px + env(safe-area-inset-top)) 28px calc(26px + env(safe-area-inset-bottom))}
.ring{width:176px;height:176px;border-radius:50%;background:conic-gradient(from 200deg,#e5484d,#f2994a,#f5d547,#4cc38a,#3db9e8,#5b6cf0,#b45ce6,#e5484d);display:grid;place-items:center;box-shadow:0 0 60px rgba(229,72,77,.25);animation:spin 18s linear infinite}
.ring div{width:140px;height:140px;border-radius:50%;background:#000;display:grid;place-items:center}
.ring b{width:34px;height:34px;border-radius:50%;background:var(--acc);box-shadow:0 0 24px rgba(229,72,77,.8)}
@keyframes spin{to{transform:rotate(360deg)}}
.spectrum h1{margin-top:36px;font-size:44px;letter-spacing:.14em;padding-left:.14em}
.spectrum .tag{margin-top:12px;font-size:16px;font-weight:400;color:#ababab}
.spectrum form{margin-top:auto}
.spectrum label{text-align:center;font-size:13px}
.spectrum input{border:0;border-bottom:2px solid #3a3a3a;border-radius:0;background:transparent;text-align:center;font-size:22px;letter-spacing:.4em;height:58px}
.spectrum input:focus{border-bottom-color:#f5f5f5}
.spectrum button{background:#f5f5f5;color:#000;margin-top:8px}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
@media (min-height:900px){.sparks .hero{height:66%}}
@media (min-width:700px){.sparks .hero{position:fixed;inset:0;height:auto;background-image:url(/gate/spark-wide.jpg);background-position:50% 40%}.sparks .hero::after{top:0;height:auto;background:radial-gradient(ellipse 52% 78% at 50% 72%,rgba(0,0,0,.9),rgba(0,0,0,.55) 60%,rgba(0,0,0,.25)),linear-gradient(rgba(0,0,0,0) 40%,rgba(0,0,0,.85))}.sparks .body{padding-bottom:48px}}
</style>
</head>
<body>
<main class="${spectrum ? 'spectrum' : 'sparks'}">
${spectrum ? `<div class="ring in" aria-hidden="true"><div><b></b></div></div>
<h1 class="in">WARNA</h1>
<p class="tag in">Every colour, your way.</p>` : `<div class="hero" role="img" aria-label="A hawker in Kuala Lumpur cooking claypot rice, sparks flying"></div>
<div class="body">
<div class="mark in"><i></i><h1>WARNA</h1></div>
<p class="tag in">Make it pop. Keep it yours.</p>
<p class="sub in">WARNA is private for now. Enter your access code to start editing.</p>`}
<form id="f" class="in" method="post" action="/__unlock" autocomplete="off" novalidate>
<label for="code">${spectrum ? 'Enter access code' : 'Access code'}</label>
<input id="code" name="code" type="password" inputmode="text" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="${spectrum ? 'ACCESS CODE' : 'ENTER CODE'}" required aria-describedby="err" autofocus>
<button id="go" type="submit">${spectrum ? 'Enter' : 'Unlock WARNA <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'}</button>
<p class="err" id="err" role="alert">${wrong ? 'That code is not right. Try again.' : ''}</p>
</form>
<p class="by">${spectrum ? 'No code yet? Ask Chow Kuan. · ' : ''}A Chow Kuan project · Malaysia</p>
${spectrum ? '' : '</div>'}
</main>
<script>
const f = document.getElementById('f'), c = document.getElementById('code'), e = document.getElementById('err'), g = document.getElementById('go');
f.addEventListener('submit', async ev => {
  ev.preventDefault(); const code = c.value.trim(); if (!code) { c.focus(); return; }
  g.disabled = true; e.textContent = '';
  try {
    const r = await fetch('/__unlock', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }), credentials: 'same-origin' });
    if (r.ok) { location.replace(location.pathname + location.hash); return; }
    e.textContent = 'That code is not right. Try again.'; f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); c.select();
  } catch (x) { e.textContent = 'No connection. Check your internet and try again.'; }
  g.disabled = false;
});
</script>
</body>
</html>`;
}
