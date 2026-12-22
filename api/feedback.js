export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const category = String(body.category || 'Idea').slice(0, 30);
    const message = String(body.message || '').trim().slice(0, 1500);
    const contact = String(body.contact || '').trim().slice(0, 120);
    const meta = String(body.meta || '').trim().slice(0, 300);

    if (!message) {
      return res.status(400).json({ ok: false, error: 'Message is required' });
    }

    const logEntry = {
      app: 'pawsture',
      ts: new Date().toISOString(),
      category,
      message,
      contact: contact || 'anonymous',
      meta,
      ua: req.headers['user-agent'] || ''
    };
    // Persisted in Vercel Function Logs for inspection & debugging
    console.log('[PAWSTURE_FEEDBACK]', JSON.stringify(logEntry));

    // Forward instant notification to ntfy.sh/hallux
    const summary = `[${category}] ${message}${contact ? `\nFrom: ${contact}` : ''}${meta ? `\nMeta: ${meta}` : ''}`;
    try {
      await fetch('https://ntfy.sh/hallux', {
        method: 'POST',
        headers: { 'Title': 'Pawsture User Feedback', 'Tags': 'cat,memo' },
        body: summary
      });
    } catch {}

    return res.status(200).json({ ok: true, id: logEntry.ts });
  } catch (err) {
    console.error('[PAWSTURE_FEEDBACK_ERROR]', err);
    return res.status(500).json({ ok: false, error: 'Failed to submit feedback' });
  }
}
