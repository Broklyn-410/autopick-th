function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function cleanText(value, maxLen = 120) {
  if (value === null || value === undefined) return '';
  return String(value).trim().slice(0, maxLen);
}

async function forwardToWebhook(webhookUrl, event) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  setCors(res);
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ ok: false, error: 'Invalid JSON body' });
      return;
    }
  }

  const productId = cleanText(body?.productId, 120);
  const modelSlug = cleanText(body?.modelSlug, 100);
  const shop = cleanText(body?.shop, 60);

  if (!productId) {
    res.status(400).json({ ok: false, error: 'productId is required' });
    return;
  }

  const event = {
    productId,
    modelSlug: modelSlug || 'unknown',
    shop: shop || 'unknown',
    timestamp: new Date().toISOString(),
    referer: cleanText(req.headers?.referer, 200),
    country: cleanText(req.headers?.['x-vercel-ip-country'], 10),
    runtime: 'vercel-serverless',
  };

  // Safe structured log (visible in Vercel Runtime Logs)
  console.log(JSON.stringify({ type: 'affiliate_click', ...event }));

  const webhookUrl = process.env.CLICK_WEBHOOK_URL;
  let webhookForwarded = false;
  if (webhookUrl && webhookUrl.startsWith('https://')) {
    webhookForwarded = await forwardToWebhook(webhookUrl, event);
  }

  res.status(200).json({
    ok: true,
    logged: true,
    webhookForwarded,
    timestamp: event.timestamp,
  });
}
