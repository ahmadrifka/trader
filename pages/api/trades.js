import { pool } from '../../lib/db';
import { requireApiAuth } from '../../lib/auth';

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 50;
const ALLOWED_TYPES = new Set(['FUTURES_OPEN', 'FUTURES_CLOSE']);
const ALLOWED_SORT_FIELDS = new Set(['trade_time', 'pnl', 'market', 'leverage']);
const ALLOWED_SORT_DIRECTIONS = new Set(['asc', 'desc']);

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return parsed;
}

function sanitizeMarket(value) {
  if (!value || value === 'ALL') return null;
  const market = String(value).trim();
  if (!/^[A-Za-z0-9_\-/]{1,30}$/.test(market)) return null;
  return market;
}

function sanitizeType(value) {
  if (!value || value === 'ALL') return null;
  const type = String(value).trim();
  return ALLOWED_TYPES.has(type) ? type : null;
}

function sanitizeSortBy(value) {
  if (!value) return 'trade_time';
  const key = String(value).trim().toLowerCase();
  return ALLOWED_SORT_FIELDS.has(key) ? key : 'trade_time';
}

function sanitizeSortDir(value) {
  if (!value) return 'desc';
  const dir = String(value).trim().toLowerCase();
  return ALLOWED_SORT_DIRECTIONS.has(dir) ? dir : 'desc';
}

function buildWhereClause({ market, type }) {
  const clauses = [];
  const params = [];

  if (market) {
    params.push(market);
    clauses.push(`market = $${params.length}`);
  }

  if (type) {
    params.push(type);
    clauses.push(`type = $${params.length}`);
  }

  return {
    whereClause: clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

export default async function handler(req, res) {
  if (!requireApiAuth(req, res)) return;

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const page = parsePositiveInt(req.query.page, 1);
  const requestedLimit = parsePositiveInt(req.query.limit, DEFAULT_LIMIT);
  const limit = Math.min(requestedLimit, MAX_LIMIT);
  const offset = (page - 1) * limit;

  const market = sanitizeMarket(req.query.market);
  const type = sanitizeType(req.query.type);
  const sortBy = sanitizeSortBy(req.query.sort_by);
  const sortDir = sanitizeSortDir(req.query.sort_dir);

  try {
    const { whereClause, params } = buildWhereClause({
      market,
      type,
    });

    const countQuery = `SELECT COUNT(*) AS count FROM trades${whereClause}`;
    const countResult = await pool.query(countQuery, params);
    const totalCount = Number.parseInt(countResult.rows?.[0]?.count || '0', 10);

    const tradesQuery = `
      SELECT * FROM trades
      ${whereClause}
      ORDER BY ${sortBy} ${sortDir}
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;
    const tradesResult = await pool.query(tradesQuery, [...params, limit, offset]);

    const statsQuery = `
      SELECT
        COUNT(*) AS total_trades,
        SUM(CASE WHEN pnl > 0 THEN 1 ELSE 0 END) AS winning_trades,
        COALESCE(SUM(pnl), 0) AS total_pnl
      FROM trades
      ${whereClause}
    `;
    const statsResult = await pool.query(statsQuery, params);
    const statsRow = statsResult.rows?.[0] || {};

    return res.status(200).json({
      trades: tradesResult.rows || [],
      total_count: totalCount,
      page,
      limit,
      stats: {
        total_trades: Number.parseInt(statsRow.total_trades || '0', 10),
        winning_trades: Number.parseInt(statsRow.winning_trades || '0', 10),
        total_pnl: Number.parseFloat(statsRow.total_pnl || '0'),
      },
    });
  } catch (error) {
    console.error('[api/trades] Failed to fetch trades:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
