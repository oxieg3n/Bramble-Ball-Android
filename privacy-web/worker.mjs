// Only the dedicated policy route calls this Worker. Other game pages use the games router.
const host = 'games.oxieg3n.com';
const path = '/BrambleBall/privacy';
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Bramble Ball Privacy Policy | Powered by Oxieg3n</title>
<link rel="canonical" href="https://${host}${path}">
<meta name="theme-color" content="#0b1223">
<meta name="description" content="How Bramble Ball for Google Play stores progress and how to manage or delete your save files.">
<style>
* {box-sizing:border-box}
html {color-scheme:dark; background:#0b1223; color:#e2e8f2; font-family:system-ui,sans-serif}
body {margin:0; border-top:.38rem solid #fbc347; background:radial-gradient(ellipse 70rem 27rem at 30% 0,#153751,transparent)}
main {max-width:45rem; margin:0 auto; padding:clamp(2.4rem,7vw,5.5rem) clamp(1.25rem,4vw,2rem) 4.5rem}
h1,h2,p {margin:0}
h1 {font-size:clamp(2.25rem,7vw,4.1rem); font-weight:900; letter-spacing:-.04em; line-height:1.04; color:#fffbeb}
h1 span {display:block; color:#fbc347; font-style:italic}
h2 {color:#77f4d5; letter-spacing:-.02em; font-size:clamp(1.25rem,4vw,1.45rem); line-height:1.2; margin:0 0 .65rem}
p {line-height:1.65; font-size:1.0625rem}
header p {color:#c1d0e0; font-size:1rem; margin:1.1rem 0 1.8rem}
main>p {color:#fffbeb; font-size:1.16rem; margin-bottom:2rem}
section {padding:1.65rem 0; border-top:1px solid #34475c}
a {color:#fbc347; text-underline-offset:.2em; overflow-wrap:anywhere}
a:focus-visible {outline:.17rem solid #77f4d5; outline-offset:.2rem}
@media print {html,body {background:white; border:none} main {padding:0} main * {color:#111!important} section {break-inside:avoid; padding:1rem 0}}
</style>
</head>
<body>
<main>
<header>
<h1><span>Bramble Ball</span> Privacy Policy</h1>
<p>Powered by Oxieg3n • <time datetime="2027-01-01">January 1, 2027</time></p>
</header>
<p>Bramble Ball for Google Play works offline. The game does not collect or share personal or sensitive data. It has no accounts, ads, analytics or tracking tools. The game does not send your progress to us or any other service.</p>
<section>
<h2>What stays on your device</h2>
<p>The game stores your progress, rigs, unlocked items, checkpoints and settings in private app storage so you can resume play. It uses touch and controller input on your device to run the game.</p>
</section>
<section>
<h2>Save files you control</h2>
<p>Export writes a readable, unencrypted JSON file to the local location you choose in Android. Keep it in a private folder. Import reads the file you select. If you confirm the replacement, the game saves a local copy of your previous profile if one exists and replaces the current profile.</p>
</section>
<section>
<h2>Retention and deletion</h2>
<p>Local progress, settings and backups remain on your device until replaced or deleted. Clearing app storage or uninstalling the game removes its private data. Exported files are separate. Delete them with your file manager.</p>
</section>
<section>
<h2>Privacy questions</h2>
<p>Contact Powered by Oxieg3n at <a href="mailto:oxiegen@oxieg3n.com">oxiegen@oxieg3n.com</a>. Email is separate from the game. You do not need to send a save file to ask a privacy question.</p>
</section>
</main>
</body>
</html>`;

export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.hostname !== host || url.pathname !== path) {
      return new Response(null, {status: 404});
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, {status: 405, headers: {Allow: 'GET, HEAD'}});
    }
    return new Response(request.method === 'HEAD' ? null : html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
      }
    });
  }
};
