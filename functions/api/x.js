/* Cloudflare Pages: POST /api/x  {a, p}  ·  Tools Hub 3 V54.0.7 */
import { handle } from './_core.js';
const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
export async function onRequest(ctx) {
  const req = ctx.request, env = ctx.env || {};
  if (req.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (req.method !== 'POST') return new Response(JSON.stringify({ ok: 1, r: { ok: 1 } }), { headers: H });
  /* Excel files live in /template (served to the server only, never straight to a browser) */
  const tpl = async (file) => {
    if (!env.ASSETS) return null;
    const r = await env.ASSETS.fetch(new Request(new URL('/template/' + encodeURIComponent(file), req.url)));
    return r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
  };
  try {
    let b = {}; try { b = await req.json(); } catch (e) { b = {}; }
    const r = await handle(env, b, ctx.waitUntil ? (pr) => ctx.waitUntil(pr) : null, tpl);
    return new Response(JSON.stringify({ ok: 1, r }), { headers: H });
  } catch (e) {
    return new Response(JSON.stringify({ ok: 0, err: e.message || 'error', code: e.code || 400 }), { status: 200, headers: H });
  }
}
