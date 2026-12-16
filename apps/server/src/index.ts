/** The Worker: HTTP routes in front of one TableRoom per table. See docs/design/server.md. */
import { TableRoom, type Env } from './table-room.js';
import { isAuthor } from './author.js';
import { CODE_PATTERN, newCode } from './codes.js';
import { invitePage } from './invite.js';
import { THEME_CHOICES, WORLD_IDS } from '@eighty-points/protocol';

export { TableRoom };
export { Directory } from './directory.js';

// The web build may be served from another origin (Expo dev server, preview hosts). No cookies are used.
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, authorization, x-author-key',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...CORS } });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const parts = url.pathname.split('/').filter(Boolean);

    // GET /t/:code  the invite page. Everything else that is not /api goes to the web app's static files
    // (wrangler.jsonc routes only /api/* and /t/* to this Worker).
    if (parts[0] === 't' && parts.length === 2 && request.method === 'GET') {
      const code = parts[1]!.toUpperCase();
      const preview = CODE_PATTERN.test(code) ? await env.TABLES.get(env.TABLES.idFromName(code)).preview() : null;
      return new Response(invitePage(code, preview, env.APP_URL), {
        status: preview ? 200 : 404,
        headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
      });
    }

    // POST /api/author  { key }: 204 if it is the author's key, so the app can unlock test tables.
    if (parts[0] === 'api' && parts[1] === 'author' && parts.length === 2 && request.method === 'POST') {
      const body = (await request.json().catch(() => null)) as { key?: unknown } | null;
      return (await isAuthor(env, body?.key)) ? new Response(null, { status: 204, headers: CORS }) : json({ error: 'Wrong key' }, 403);
    }

    // GET /api/author/tables  (header x-author-key): every table in the directory, with a preview.
    // DELETE /api/author/tables  (header x-author-key, body { codes? }): deletes every listed table plus any extra codes.
    if (parts[0] === 'api' && parts[1] === 'author' && parts[2] === 'tables' && parts.length === 3) {
      if (!(await isAuthor(env, request.headers.get('x-author-key')))) return json({ error: 'Wrong key' }, 403);
      const dir = env.DIRECTORY.get(env.DIRECTORY.idFromName('all'));
      const listed = await dir.list();
      if (request.method === 'GET') {
        const rows = await Promise.all(
          listed.map(async (e) => {
            const preview = await env.TABLES.get(env.TABLES.idFromName(e.code)).preview();
            if (!preview) await dir.remove(e.code); // gone already (expired)
            return preview ? { ...preview, createdAt: e.createdAt } : null;
          }),
        );
        return json({ tables: rows.filter((r) => r !== null) });
      }
      if (request.method === 'DELETE') {
        const body = (await request.json().catch(() => null)) as { codes?: unknown } | null;
        const extra = Array.isArray(body?.codes) ? body.codes.filter((c): c is string => typeof c === 'string').map((c) => c.toUpperCase()).filter((c) => CODE_PATTERN.test(c)) : [];
        const codes = [...new Set([...listed.map((e) => e.code), ...extra])];
        let deleted = 0;
        for (const c of codes) {
          if (await env.TABLES.get(env.TABLES.idFromName(c)).authorDelete()) deleted++;
          await dir.remove(c);
        }
        return json({ deleted });
      }
    }

    if (parts[0] !== 'api' || parts[1] !== 'tables') return json({ error: 'Not found' }, 404);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    // POST /api/tables  { name, token, look?, testMode?, authorKey? }
    if (parts.length === 2 && request.method === 'POST') {
      const body = (await request.json().catch(() => null)) as { name?: unknown; token?: unknown; look?: { world?: unknown; theme?: unknown }; testMode?: unknown; authorKey?: unknown } | null;
      const name = typeof body?.name === 'string' ? body.name.trim() : '';
      const token = typeof body?.token === 'string' ? body.token : '';
      const world = WORLD_IDS.find((w) => w === body?.look?.world);
      const theme = THEME_CHOICES.find((t) => t === body?.look?.theme);
      const look = world && theme ? { world, theme } : undefined;
      // The name may be empty: the player is then called by their figure's name.
      if (name.length > 24 || token.length < 16 || token.length > 128) return json({ error: 'Token required' }, 400);
      const testMode = body?.testMode === true;
      if (testMode && !(await isAuthor(env, body?.authorKey))) return json({ error: 'Only the author can create test tables' }, 403);
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = newCode();
        if (await env.TABLES.get(env.TABLES.idFromName(code)).init(code, name, token, look, testMode)) {
          await env.DIRECTORY.get(env.DIRECTORY.idFromName('all')).add(code, Date.now(), testMode);
          return json({ code, seat: 0 }, 201);
        }
      }
      return json({ error: 'Try again' }, 503);
    }

    const code = parts[2]?.toUpperCase();
    if (!code || !CODE_PATTERN.test(code)) return json({ error: 'Not found' }, 404);
    const stub = env.TABLES.get(env.TABLES.idFromName(code));

    const bearer = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';

    // GET /api/tables/:code  (with a Bearer token, also says whether this phone may delete it)
    if (parts.length === 3 && request.method === 'GET') {
      const preview = await stub.preview();
      if (!preview) return json({ error: 'Not found' }, 404);
      return json(bearer ? { ...preview, canDelete: await stub.canDelete(bearer) } : preview);
    }

    // DELETE /api/tables/:code  with "Authorization: Bearer <token>": the creator deletes a finished or idle table.
    // With "x-author-key" instead: the author deletes any table, in any state.
    if (parts.length === 3 && request.method === 'DELETE') {
      if (!(await stub.preview())) return json({ error: 'Not found' }, 404);
      if (await isAuthor(env, request.headers.get('x-author-key'))) {
        await stub.authorDelete();
        await env.DIRECTORY.get(env.DIRECTORY.idFromName('all')).remove(code);
        return json({ ok: true });
      }
      return (bearer && (await stub.deleteTable(bearer)))
        ? json({ ok: true })
        : json({ error: 'Only the table creator can delete it, once the game is over or after a day with no moves.' }, 403);
    }

    // GET /api/tables/:code/history  with "Authorization: Bearer <token>" (kept out of the URL and logs).
    if (parts.length === 4 && parts[3] === 'history' && request.method === 'GET') {
      const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
      const history = token ? await stub.history(token) : null;
      return history
        ? new Response(JSON.stringify(history), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...CORS } })
        : json({ error: 'Not found' }, 404);
    }

    // GET /api/tables/:code/ws
    if (parts.length === 4 && parts[3] === 'ws') return stub.fetch(request);

    return json({ error: 'Not found' }, 404);
  },
} satisfies ExportedHandler<Env>;

