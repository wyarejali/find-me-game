// GET /api/hits?t=TOKEN  -> returns stored hits (token-gated)
const VIEW_TOKEN = '9fd16d32111361d6e97795e733f85148';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const token = url.searchParams.get('t');
  if (token !== VIEW_TOKEN) {
    return new Response('Unauthorized', { status: 401 });
  }

  const out = [];
  let cursor = undefined;
  // page through all hit keys
  do {
    const listed = await env.KV.list({ prefix: 'hit:', cursor });
    for (const k of listed.keys) {
      const v = await env.KV.get(k.name);
      if (v) {
        try { out.push(JSON.parse(v)); } catch (e) {}
      }
    }
    cursor = listed.list_complete ? undefined : listed.cursor;
  } while (cursor);

  out.sort((a, b) => b.ts - a.ts);
  return Response.json({ hits: out }, {
    headers: { 'Cache-Control': 'no-store' }
  });
}
