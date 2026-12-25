function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export default async function handler(req, res) {
  setCors(res);
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  if (req.method !== 'GET') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const sheetConfigured = Boolean(process.env.SHEET_CSV_URL);
  const webhookConfigured = Boolean(process.env.CLICK_WEBHOOK_URL);

  res.status(200).json({
    ok: true,
    mode: sheetConfigured ? 'vercel-live-sheet' : 'vercel-static-fallback',
    updatedAt: new Date().toISOString(),
    features: {
      sheetConfigured,
      webhookConfigured,
    },
  });
}
