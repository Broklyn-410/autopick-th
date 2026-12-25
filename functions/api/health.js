const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const { env } = context;
  const sheetConfigured = Boolean(env?.SHEET_CSV_URL);
  const webhookConfigured = Boolean(env?.CLICK_WEBHOOK_URL);
  const kvConfigured = Boolean(env?.CLICKS_KV);

  const payload = {
    ok: true,
    mode: sheetConfigured ? 'cloudflare-live-sheet' : 'cloudflare-static-fallback',
    updatedAt: new Date().toISOString(),
    features: {
      sheetConfigured,
      webhookConfigured,
      kvConfigured,
    },
  };

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}
