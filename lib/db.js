import { Pool } from 'pg';

const globalForDb = globalThis;

function createPool() {
  return new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'trading',
    password: process.env.DB_PASSWORD || 'postgres',
    port: Number(process.env.DB_PORT || 5432),
    max: Number(process.env.DB_POOL_MAX || 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
}

export const pool = globalForDb.__tradingDashboardPool ?? createPool();
if (!globalForDb.__tradingDashboardPool) {
  globalForDb.__tradingDashboardPool = pool;
}
