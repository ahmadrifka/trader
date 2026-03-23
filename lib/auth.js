export function isApiAuthorized(req) {
  const requiredApiKey = process.env.DASHBOARD_API_KEY;
  if (!requiredApiKey) return true;

  const provided = req.headers['x-dashboard-key'];
  return typeof provided === 'string' && provided.length > 0 && provided === requiredApiKey;
}

export function requireApiAuth(req, res) {
  if (isApiAuthorized(req)) return true;

  res.status(401).json({ error: 'Unauthorized' });
  return false;
}
