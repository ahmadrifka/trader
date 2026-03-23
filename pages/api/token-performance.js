import { pool } from '../../lib/db';
import { requireApiAuth } from '../../lib/auth';

function sanitizeFilter(value) {
  if (!value || value === 'ALL') return null;
  return String(value).trim();
}

export default async function handler(req, res) {
  if (!requireApiAuth(req, res)) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const market = sanitizeFilter(req.query.market);
  const params = [];
  const where = ["type = 'FUTURES_CLOSE'", 'pnl IS NOT NULL'];

  if (market) {
    params.push(market);
    where.push(`market = $${params.length}`);
  }

  try {
    const result = await pool.query(
      `
      SELECT
        market,
        COUNT(*) AS trade_count,
        SUM(CASE WHEN pnl > 0 THEN 1 ELSE 0 END) AS winning_trades,
        SUM(CASE WHEN pnl < 0 THEN 1 ELSE 0 END) AS losing_trades,
        COALESCE(SUM(pnl), 0) AS total_pnl,
        AVG(CASE WHEN pnl > 0 THEN pnl END) AS avg_win,
        AVG(CASE WHEN pnl < 0 THEN pnl END) AS avg_loss
      FROM trades
      WHERE ${where.join(' AND ')}
      GROUP BY market
      ORDER BY total_pnl DESC
      `,
      params,
    );

    return res.status(200).json({ performance: result.rows });
  } catch (error) {
    console.error('[api/token-performance] Failed:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
