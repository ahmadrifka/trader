-- Migration: Create balance_history table
-- Description: Stores historical balance snapshots for tracking portfolio performance
-- Created: 2025-03-23

-- Drop table if exists (for clean slate)
DROP TABLE IF EXISTS balance_history CASCADE;

-- Create balance_history table
CREATE TABLE balance_history (
  id SERIAL PRIMARY KEY,
  balance NUMERIC NOT NULL,
  usd_value NUMERIC NOT NULL,
  recorded_at TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_balance_history_recorded_at ON balance_history(recorded_at DESC);

-- Add comments for documentation
COMMENT ON TABLE balance_history IS 'Stores historical balance snapshots for portfolio tracking';
COMMENT ON COLUMN balance_history.balance IS 'Native token balance (e.g., SOL)';
COMMENT ON COLUMN balance_history.usd_value IS 'Balance value in USD';
COMMENT ON COLUMN balance_history.recorded_at IS 'Timestamp when balance was recorded';
