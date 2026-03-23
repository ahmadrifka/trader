#!/bin/sh
set -e

# Configure psql for Docker env (TCP connection)
export PGHOST=${DB_HOST:-127.0.0.1}
export PGPORT=${DB_PORT:-5432}
export PGDATABASE=trading
export PGUSER=postgres
export PGPASSWORD=${DB_PASSWORD:-postgres}

# Run DB migrations
echo "[migrate] Ensuring 'trades' table exists (connecting to $PGHOST:$PGPORT)..."
psql <<'EOSQL'
CREATE TABLE IF NOT EXISTS trades (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL,
  market TEXT NOT NULL,
  side TEXT NOT NULL,
  leverage NUMERIC NOT NULL,
  entry_price NUMERIC,
  exit_price NUMERIC,
  pnl NUMERIC,
  pnl_percent TEXT,
  margin NUMERIC,
  notional_value NUMERIC,
  trade_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  mode TEXT DEFAULT 'paper'
);

CREATE INDEX IF NOT EXISTS idx_trades_type ON trades(type);
CREATE INDEX IF NOT EXISTS idx_trades_market ON trades(market);
CREATE INDEX IF NOT EXISTS idx_trades_trade_time ON trades(trade_time DESC);
EOSQL

echo "[start] Running dashboard..."
exec "$@"
