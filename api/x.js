/* Vercel: same server as Cloudflare (functions/api/x.js). Needs DATABASE_URL + CONTROL_KEY in Vercel too.
   If this Vercel project has no DATABASE_URL, every call is passed to the Cloudflare server (SERVER_URL). */
import fs from 'fs';
import path from 'path';
import { handle } from '../functions/api/_core.js';
const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const CF = process.env.SERVER_URL || '';
const tpl = async (file) => { try { return new Uint8Array(fs.readFileSync(path.join(process.cwd(), 'template', path.basename(file)))); } catch (e) { return null; } };
async function run(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (!(process.env.DATABASE_URL || process.env.POSTGRES_URL) && CF) {
    try {
      const r = await fetch(CF.replace(/\/$/, '') + '/api/x', { method: request.method, headers: { 'Content-Type': 'application/json' }, body: request.method === 'POST' ? await request.text() : undefined, signal: AbortSignal.timeout(28000) });
      return new Response(await r.text(), { status: r.status, headers: H });
    } catch (e) { return new Response(JSON.stringify({ ok: 0, err: 'Server not reachable: ' + (e.message || 'error') }), { headers: H }); }
  }
  if (request.method !== 'POST') return new Response(JSON.stringify({ ok: 1, r: { ok: 1 } }), { headers: H });
  try {
    let b = {}; try { b = JSON.parse(await request.text() || '{}'); } catch (e) { b = {}; }
    const r = await handle(process.env, b, null, tpl);
    return new Response(JSON.stringify({ ok: 1, r }), { headers: H });
  } catch (e) { return new Response(JSON.stringify({ ok: 0, err: e.message || 'error', code: e.code || 400 }), { headers: H }); }
}
export const GET = run, POST = run, OPTIONS = run;
