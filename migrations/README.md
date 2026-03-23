# Database Migrations

This folder contains migration scripts for the Trading Dashboard database.

## Migrations

### 001_create_trades_table.sql
Creates the `trades` table to store all trading operations.

**Table: trades**
- `id` (SERIAL PRIMARY KEY) - Auto-incrementing unique identifier
- `type` (VARCHAR(20)) - Trade type: FUTURES_OPEN or FUTURES_CLOSE
- `market` (VARCHAR(20)) - Market symbol (e.g., SOL, BTC, ETH)
- `side` (VARCHAR(10)) - Trade direction: LONG or SHORT
- `leverage` (INTEGER) - Leverage multiplier
- `entry_price` (NUMERIC) - Price at position entry
- `exit_price` (NUMERIC) - Price at position exit (null for open positions)
- `pnl` (NUMERIC) - Profit/loss amount
- `pnl_percent` (VARCHAR(10)) - Profit/loss percentage
- `margin` (NUMERIC) - Margin used for the position
- `notional_value` (NUMERIC) - Total position value (margin x leverage)
- `trade_time` (TIMESTAMP) - Timestamp when trade occurred
- `mode` (VARCHAR(10)) - Trading mode: paper or live (default: paper)
- `trade_mode` (VARCHAR(20)) - Algorithm mode: standard, scalping, etc.

**Indexes:**
- idx_trades_type
- idx_trades_market
- idx_trades_trade_time (DESC)
- idx_trades_mode
- idx_trades_trade_mode

### 002_create_balance_history_table.sql
Creates the `balance_history` table to track portfolio performance over time.

**Table: balance_history**
- `id` (SERIAL PRIMARY KEY) - Auto-incrementing unique identifier
- `balance` (NUMERIC) - Native token balance (e.g., SOL)
- `usd_value` (NUMERIC) - Balance value in USD
- `recorded_at` (TIMESTAMP) - Timestamp when balance was recorded

**Indexes:**
- idx_balance_history_recorded_at (DESC)

## Running Migrations

### Using the migration runner script (Recommended)

```bash
# With default settings (localhost, postgres/trading)
./migrations/run_migrations.sh

# With custom settings via environment variables
DB_HOST=your-host DB_PASSWORD=your-password ./migrations/run_migrations.sh
```

### Running individual migrations manually

```bash
# Run a single migration
psql -h localhost -U postgres -d trading -f migrations/001_create_trades_table.sql

# Or with custom settings
PGPASSWORD=your_password psql -h your_host -U postgres -d trading -f migrations/001_create_trades_table.sql
```

## Environment Variables

- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 5432)
- `DB_NAME` - Database name (default: trading)
- `DB_USER` - Database user (default: postgres)
- `DB_PASSWORD` - Database password (default: postgres)

## Notes

- Migrations are executed in alphabetical/numerical order (001, 002, etc.)
- Each migration includes DROP TABLE IF EXISTS for clean re-runs
- All tables include comments for documentation
- Indexes are created for query performance
- The migration runner will stop on the first error
