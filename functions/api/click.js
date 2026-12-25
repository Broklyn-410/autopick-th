const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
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

function cleanText(value, maxLen = 120) {
  if (value === null || value === undefined) return '';
  return String(value).trim().slice(0, maxLen);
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

async function saveToKv(kv, event) {
  try {
    const key = `click:${event.modelSlug || 'unknown'}:${event.productId || 'unknown'}`;
    const current = Number((await kv.get(key)) || '0');
    await kv.put(key, String(current + 1));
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
  const modelSlug = cleanText(body?.modelSlug, 100);
  const shop = cleanText(body?.shop, 60);

  if (!productId) {
    return jsonResponse({ ok: false, error: 'productId is required' }, 400);
  }

  const event = {
    productId,
    modelSlug: modelSlug || 'unknown',
    shop: shop || 'unknown',
    timestamp: new Date().toISOString(),
    referer: cleanText(request.headers.get('referer'), 200),
    country: cleanText(request.cf?.country, 10),
    runtime: 'cloudflare-pages-functions',
  };

  // Safe structured log (visible in Cloudflare Pages Functions logs)
  console.log(JSON.stringify({ type: 'affiliate_click', ...event }));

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
    webhookScheduled,
    kvScheduled,
    timestamp: event.timestamp,
  });
}
