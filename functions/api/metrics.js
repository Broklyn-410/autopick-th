/**
 * Authorized aggregated click metrics endpoint for Project CONSTELLATION.
 * Protected by Bearer token in Cloudflare secret `CONSTELLATION_API_TOKEN`.
 * Returns ONLY aggregated counters (no PII, no individual logs).
 * Outbound clicks are NOT confirmed orders.
 */
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function listPrefixCounts(kv, prefix, limit = 200) {
  const result = {};
  const listed = await kv.list({ prefix, limit });
  const keys = listed?.keys || [];
  await Promise.all(
    keys.map(async (item) => {
      const shortKey = item.name.slice(prefix.length);
      const val = Number((await kv.get(item.name)) || '0');
      result[shortKey] = Number.isFinite(val) ? val : 0;
    })
  );
  return {
    counts: result,
    truncated: Boolean(listed?.list_complete === false),
  };
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { request, env } = context;

  const expectedToken = env?.CONSTELLATION_API_TOKEN;
  if (!expectedToken) {
    return jsonResponse(
      {
        ok: false,
        error: 'Metrics API is locked until CONSTELLATION_API_TOKEN secret is configured.',
      },
      503
    );
  }

  const authHeader = request.headers.get('Authorization') || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const providedToken = match ? match[1].trim() : '';

  if (!providedToken || !timingSafeEqual(providedToken, expectedToken)) {
    return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
  }

  if (!env?.CLICKS_KV || typeof env.CLICKS_KV.list !== 'function') {
    return jsonResponse({
      ok: true,
      brand: 'AutoSelect TH',
      storage: 'not-configured',
      note: 'Bind free Cloudflare CLICKS_KV namespace to persist aggregated click counts.',
      totals: { outboundClicks: 0, isConfirmedOrder: false },
      byModel: {},
      byProduct: {},
      byDay: {},
      byUtmSource: {},
      generatedAt: new Date().toISOString(),
    });
  }

  const [totalRaw, byModel, byProduct, byDay, byUtm] = await Promise.all([
    env.CLICKS_KV.get('agg:total'),
    listPrefixCounts(env.CLICKS_KV, 'agg:model:', 100),
    listPrefixCounts(env.CLICKS_KV, 'agg:product:', 300),
    listPrefixCounts(env.CLICKS_KV, 'agg:day:', 90),
    listPrefixCounts(env.CLICKS_KV, 'agg:utm:', 100),
  ]);

  return jsonResponse({
    ok: true,
    brand: 'AutoSelect TH',
    storage: 'cloudflare-kv',
    totals: {
      outboundClicks: Number(totalRaw || '0'),
      isConfirmedOrder: false,
    },
    byModel: byModel.counts,
    byProduct: byProduct.counts,
    byDay: byDay.counts,
    byUtmSource: byUtm.counts,
    truncated: {
      byModel: byModel.truncated,
      byProduct: byProduct.truncated,
      byDay: byDay.truncated,
      byUtmSource: byUtm.truncated,
    },
    generatedAt: new Date().toISOString(),
  });
}
