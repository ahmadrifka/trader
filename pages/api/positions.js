import { requireApiAuth } from '../../lib/auth';

const DEFAULT_MARKET_DATA = { price: 90, change24h: 0 };
const BOT_REQUEST_TIMEOUT_MS = Number(process.env.BOT_TIMEOUT_MS || 5000);

async function fetchWithTimeout(url, timeoutMs) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Bot API returned ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  if (!requireApiAuth(req, res)) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const botApiUrl = process.env.BOT_API_URL || 'http://127.0.0.1:3004/';

  try {
    const botData = await fetchWithTimeout(botApiUrl, BOT_REQUEST_TIMEOUT_MS);

    return res.status(200).json({
      positions: botData?.positions || {},
      marketData: botData?.market || DEFAULT_MARKET_DATA,
    });
  } catch (error) {
    console.error('[api/positions] Failed to fetch bot positions:', error);

    return res.status(200).json({
      positions: {},
      marketData: DEFAULT_MARKET_DATA,
      warning: 'Bot API unavailable, returning fallback data',
    });
  }
}
