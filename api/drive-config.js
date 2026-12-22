export default function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  return res.status(200).json({ configured: Boolean(clientId), clientId });
}
