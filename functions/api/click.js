const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const DEDUPE_WINDOW_MS = 3000;
const recentEvents = new Map();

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

function cleanText(value, maxLen = 120) {
  if (value === null || value === undefined) return '';
  return String(value).trim().slice(0, maxLen);
}

function pruneRecent(now) {
  if (recentEvents.size < 200) return;
  for (const [key, ts] of recentEvents.entries()) {
    if (now - ts > DEDUPE_WINDOW_MS) {
      recentEvents.delete(key);
    }
  }
}

async function forwardToWebhook(webhookUrl, event) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
      signal: controller.signal,
    });
  } catch {
    // Non-fatal: click tracking must never break navigation UX.
  } finally {
    clearTimeout(timeout);
  }
}

async function incrementKv(kv, key) {
  const current = Number((await kv.get(key)) || '0');
  await kv.put(key, String(current + 1));
}

async function saveToKv(kv, event) {
  try {
    const day = event.timestamp.slice(0, 10);
    await Promise.all([
      incrementKv(kv, 'agg:total'),
      incrementKv(kv, `agg:day:${day}`),
      incrementKv(kv, `agg:model:${event.modelSlug}`),
      incrementKv(kv, `agg:product:${event.productId}`),
      ...(event.utmSource
        ? [incrementKv(kv, `agg:utm:${event.utmSource}`)]
        : []),
    ]);
  } catch {
    // Non-fatal
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context) {
  const { request, env, waitUntil } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const productId = cleanText(body?.productId, 120);
  const modelSlug = cleanText(body?.modelSlug, 100) || 'unknown';
  const shop = cleanText(body?.shop, 60) || 'unknown';
  const utmSource = cleanText(body?.utmSource, 64);
  const utmMedium = cleanText(body?.utmMedium, 64);
  const utmCampaign = cleanText(body?.utmCampaign, 64);
  const eventId = cleanText(body?.eventId, 160);

  if (!productId) {
    return jsonResponse({ ok: false, error: 'productId is required' }, 400);
  }

  // Soft duplicate prevention within short window (per isolate)
  const now = Date.now();
  pruneRecent(now);
  const dedupeKey = eventId || `${modelSlug}:${productId}:${utmSource}`;
  const prevTs = recentEvents.get(dedupeKey) || 0;
  if (now - prevTs < DEDUPE_WINDOW_MS) {
    return jsonResponse({
      ok: true,
      logged: false,
      deduplicated: true,
      note: 'Duplicate click suppressed within window',
      timestamp: new Date(now).toISOString(),
    });
  }
  recentEvents.set(dedupeKey, now);

  // Privacy-minimized event: no IP, no raw user-agent, no cookies
  const event = {
    type: 'outbound_click',
    eventId: eventId || undefined,
    productId,
    modelSlug,
    shop,
    timestamp: new Date(now).toISOString(),
    ...(utmSource ? { utmSource } : {}),
    ...(utmMedium ? { utmMedium } : {}),
    ...(utmCampaign ? { utmCampaign } : {}),
    runtime: 'cloudflare-pages-functions',
    isConfirmedOrder: false,
  };

  console.log(JSON.stringify(event));

  const tasks = [];
  const webhookUrl = env?.CLICK_WEBHOOK_URL;
  let webhookScheduled = false;
  if (webhookUrl && webhookUrl.startsWith('https://')) {
    webhookScheduled = true;
    tasks.push(forwardToWebhook(webhookUrl, event));
  }

  let kvScheduled = false;
  if (env?.CLICKS_KV && typeof env.CLICKS_KV.get === 'function') {
    kvScheduled = true;
    tasks.push(saveToKv(env.CLICKS_KV, event));
  }

  if (tasks.length > 0) {
    const combined = Promise.allSettled(tasks);
    if (typeof waitUntil === 'function') {
      waitUntil(combined);
    } else {
      await combined;
    }
  }

  return jsonResponse({
    ok: true,
    logged: true,
    deduplicated: false,
    webhookScheduled,
    kvScheduled,
    timestamp: event.timestamp,
  });
}
