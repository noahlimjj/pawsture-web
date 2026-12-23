const DEFAULT_CLIENT_ID = '787012926235-631vgc2ha1nb77ieu2vl16irjsq4berc.apps.googleusercontent.com';

export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const clientId = (process.env.GOOGLE_CLIENT_ID || DEFAULT_CLIENT_ID).trim();
  const offlineReady = Boolean((process.env.GOOGLE_CLIENT_SECRET || '').trim());
  return res.status(200).json({ configured: Boolean(clientId), clientId, offlineReady });
}
