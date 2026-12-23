const DEFAULT_CLIENT_ID = '787012926235-631vgc2ha1nb77ieu2vl16irjsq4berc.apps.googleusercontent.com';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const clientId = (process.env.GOOGLE_CLIENT_ID || DEFAULT_CLIENT_ID).trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!clientSecret) {
    return res.status(503).json({ error: 'GOOGLE_CLIENT_SECRET not configured on Vercel' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const params = new URLSearchParams();
  params.set('client_id', clientId);
  params.set('client_secret', clientSecret);

  if (body.code) {
    params.set('code', String(body.code));
    params.set('redirect_uri', 'postmessage');
    params.set('grant_type', 'authorization_code');
  } else if (body.refresh_token) {
    params.set('refresh_token', String(body.refresh_token));
    params.set('grant_type', 'refresh_token');
  } else {
    return res.status(400).json({ error: 'Missing code or refresh_token' });
  }

  try {
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString()
    });
    const data = await r.json();
    if (!r.ok || !data.access_token) {
      return res.status(r.status || 400).json({ error: data.error || 'token_exchange_failed', detail: data.error_description || '' });
    }
    return res.status(200).json({
      access_token: data.access_token,
      refresh_token: data.refresh_token || '',
      expires_in: Number(data.expires_in || 3500)
    });
  } catch (e) {
    return res.status(500).json({ error: 'oauth_request_failed' });
  }
}
