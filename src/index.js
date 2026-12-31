const VIEW_TOKEN = '9fd16d32111361d6e97795e733f85148';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/log' && request.method === 'POST') {
      return handleLog(request, env);
    }
    if (url.pathname === '/api/hits' && request.method === 'GET') {
      return handleHits(request, env);
    }
    if (url.pathname === '/api/clear' && request.method === 'POST') {
      return handleClear(request, env);
    }

    // Everything else is served from the static assets in /public
    return env.ASSETS.fetch(request);
  }
};

async function handleLog(request, env) {
  try {
    let body = {};
    try { body = await request.json(); } catch (e) { body = {}; }

    const lat = Number(body.lat);
    const lng = Number(body.lng);
    const acc = body.accuracy != null ? Number(body.accuracy) : null;
    const source = body.source === 'gps' ? 'gps' : 'open';

    const cf = request.cf || {};
    const hit = {
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()),
      ts: Date.now(),
      source: source,
      lat: Number.isFinite(lat) ? lat : null,
      lng: Number.isFinite(lng) ? lng : null,
      accuracy: Number.isFinite(acc) ? acc : null,
      ip: request.headers.get('CF-Connecting-IP') || null,
      ipCity: cf.city || null,
      ipRegion: cf.region || null,
      ipCountry: cf.country || null,
      ipLat: cf.latitude ? Number(cf.latitude) : null,
      ipLng: cf.longitude ? Number(cf.longitude) : null,
      ua: request.headers.get('User-Agent') || null
    };

    await env.KV.put('hit:' + hit.ts + ':' + hit.id, JSON.stringify(hit), {
      expirationTtl: 60 * 60 * 24 * 7
    });

    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

async function handleHits(request, env) {
  const url = new URL(request.url);
  if (url.searchParams.get('t') !== VIEW_TOKEN) {
    return new Response('Unauthorized', { status: 401 });
  }

  const out = [];
  let cursor;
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
  return Response.json({ hits: out }, { headers: { 'Cache-Control': 'no-store' } });
}

async function handleClear(request, env) {
  const url = new URL(request.url);
  if (url.searchParams.get('t') !== VIEW_TOKEN) {
    return new Response('Unauthorized', { status: 401 });
  }

  let deleted = 0;
  let cursor;
  do {
    const listed = await env.KV.list({ prefix: 'hit:', cursor });
    for (const k of listed.keys) {
      await env.KV.delete(k.name);
      deleted++;
    }
    cursor = listed.list_complete ? undefined : listed.cursor;
  } while (cursor);

  return Response.json({ ok: true, deleted }, { headers: { 'Cache-Control': 'no-store' } });
}
