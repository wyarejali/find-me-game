// POST /api/log  -> stores one location hit in KV
export async function onRequestPost({ request, env }) {
  try {
    let body = {};
    try { body = await request.json(); } catch (e) { body = {}; }

    const lat = Number(body.lat);
    const lng = Number(body.lng);
    const acc = body.accuracy != null ? Number(body.accuracy) : null;
    const source = body.source === 'gps' ? 'gps' : 'open';

    const cf = request.cf || {};
    const hit = {
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)),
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

    const key = 'hit:' + hit.ts + ':' + hit.id;
    // keep hits for 7 days
    await env.KV.put(key, JSON.stringify(hit), { expirationTtl: 60 * 60 * 24 * 7 });

    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
