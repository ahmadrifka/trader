import { pool } from '../../lib/db';
import { requireApiAuth } from '../../lib/auth';

export default async function handler(req, res) {
  if (!requireApiAuth(req, res)) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const result = await pool.query(`
      SELECT DISTINCT market
      FROM trades
      WHERE market IS NOT NULL
      ORDER BY market
    `);

    return res.status(200).json({
      tokens: result.rows.map((row) => row.market),
    });
  } catch (error) {
    console.error('[api/tokens] Failed to fetch tokens:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
