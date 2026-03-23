-- Migration: Create trades table
-- Description: Stores all trading operations including open/close positions
-- Created: 2025-03-23

-- Drop table if exists (for clean slate)
DROP TABLE IF EXISTS trades CASCADE;

-- Create trades table
CREATE TABLE trades (
  id SERIAL PRIMARY KEY,
  type VARCHAR(20) NOT NULL,
  market VARCHAR(20) NOT NULL,
  side VARCHAR(10) NOT NULL,
  leverage INTEGER NOT NULL,
  entry_price NUMERIC,
  exit_price NUMERIC,
  pnl NUMERIC,
  pnl_percent VARCHAR(10),
  margin NUMERIC,
  notional_value NUMERIC,
  trade_time TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW(),
  mode VARCHAR(10) DEFAULT 'paper',
  trade_mode VARCHAR(20)
);

-- Create indexes for performance
CREATE INDEX idx_trades_type ON trades(type);
CREATE INDEX idx_trades_market ON trades(market);
CREATE INDEX idx_trades_trade_time ON trades(trade_time DESC);
CREATE INDEX idx_trades_mode ON trades(mode);
CREATE INDEX idx_trades_trade_mode ON trades(trade_mode);

-- Add comments for documentation
COMMENT ON TABLE trades IS 'Stores all trading operations and their performance metrics';
COMMENT ON COLUMN trades.type IS 'Trade type: FUTURES_OPEN or FUTURES_CLOSE';
COMMENT ON COLUMN trades.market IS 'Market symbol (e.g., SOL, BTC, ETH)';
COMMENT ON COLUMN trades.side IS 'Trade direction: LONG or SHORT';
COMMENT ON COLUMN trades.leverage IS 'Leverage multiplier';
COMMENT ON COLUMN trades.entry_price IS 'Price at position entry';
COMMENT ON COLUMN trades.exit_price IS 'Price at position exit (null for open positions)';
COMMENT ON COLUMN trades.pnl IS 'Profit/loss amount';
COMMENT ON COLUMN trades.pnl_percent IS 'Profit/loss percentage';
COMMENT ON COLUMN trades.margin IS 'Margin used for the position';
COMMENT ON COLUMN trades.notional_value IS 'Total position value (margin x leverage)';
COMMENT ON COLUMN trades.trade_time IS 'Timestamp when trade occurred';
COMMENT ON COLUMN trades.mode IS 'Trading mode: paper or live';
COMMENT ON COLUMN trades.trade_mode IS 'Algorithm mode: standard, scalping, etc.';
