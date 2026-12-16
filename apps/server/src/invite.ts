/** The invite page at /t/CODE: what a friend sees after tapping the link. See docs/design/invites-identity.md. */

export type Preview = { code: string; status: string; names: (string | null)[]; open: boolean; testMode?: boolean };

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const spaced = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;

/**
 * @param appUrl Expo Go link to the published app (`exp://…`), or empty while there is none. The table code is
 * added as `?code=` so the app can open the table.
 */
export function invitePage(code: string, preview: Preview | null, appUrl = ''): string {
  let body: string;
  if (!preview) {
    body = `<h1>Table ${esc(spaced(code))} was not found</h1>
<p>Check the link, or ask your friend to send it again.</p>
<a class="btn" href="/">Start a new table</a>`;
  } else {
    const seated = preview.names.filter((n): n is string => !!n);
    const who = seated.length ? `${seated.map(esc).join(', ')} ${seated.length === 1 ? 'is' : 'are'} at the table.` : '';
    const state =
      preview.status === 'lobby'
        ? `${preview.open ? `${4 - seated.length} of 4 seats open.` : 'All seats are taken.'}`
        : 'The game has started. If you were already seated, open it again to rejoin.';
    const app = appUrl
      ? `<a class="btn secondary" href="${esc(`${appUrl}${appUrl.includes('?') ? '&' : '?'}code=${code}`)}">Open in the app</a>
<details><summary>First time with the app?</summary><ol>
<li>Install <b>Expo Go</b> from the App Store or Google Play.</li>
<li>Sign in to Expo Go with a free Expo account.</li>
<li>Ask the table creator to invite you to the game's Expo organization, then tap “Open in the app” again.</li>
</ol></details>`
      : '';
    body = `<p class="kicker">You're invited to play</p>
<h1>80 Points</h1>
<div class="code">${esc(spaced(code))}</div>
<p>${who} ${state}</p>
${preview.testMode ? '<p><b>🧪 This is a test table:</b> everyone can see every hand.</p>' : ''}
<a class="btn" href="/play/${esc(code)}">Play in the browser</a>
${app}`;
  }
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>80 Points · Table ${esc(spaced(code))}</title>
<meta property="og:title" content="Join my 80 Points table">
<meta property="og:description" content="Table ${esc(spaced(code))}. Tap to take a seat.">
<style>
  body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
    font: 16px/1.45 system-ui, -apple-system, sans-serif; color: #fff;
    background: radial-gradient(circle at 50% 30%, #1f7a4d, #0c3b24 75%); }
  main { box-sizing: border-box; width: min(420px, 100% - 32px); padding: 28px 24px; border-radius: 20px; text-align: center;
    background: rgba(0,0,0,.28); box-shadow: 0 10px 30px rgba(0,0,0,.35); }
  .kicker { margin: 0; color: #f2c14e; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; font-size: 13px; }
  h1 { margin: 6px 0 12px; font-size: 30px; }
  .code { display: inline-block; padding: 6px 16px; border-radius: 10px; background: #fff; color: #0c3b24;
    font: 700 26px/1.2 ui-monospace, Menlo, monospace; letter-spacing: .12em; }
  .btn { display: block; margin-top: 14px; padding: 14px; border-radius: 999px; background: #f2c14e;
    color: #2b1d00; font-weight: 700; text-decoration: none; }
  .btn.secondary { background: transparent; color: #fff; border: 2px solid rgba(255,255,255,.6); }
  details { margin-top: 14px; text-align: left; color: #d9eee2; }
  summary { cursor: pointer; text-align: center; }
</style>
</head><body><main>
${body}
</main></body></html>`;
}
