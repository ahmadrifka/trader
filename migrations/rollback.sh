#!/bin/bash
# Rollback Script for Trading Dashboard
# Drops all tables created by migrations

set -e

# Database configuration (can be overridden by environment variables)
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-trading}
DB_USER=${DB_USER:-postgres}
DB_PASSWORD=${DB_PASSWORD:-postgres}

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo "=========================================="
echo "Trading Dashboard - Database Rollback"
echo "=========================================="
echo ""
echo "Database: $DB_HOST:$DB_PORT/$DB_NAME"
echo "User: $DB_USER"
echo ""
echo -e "${YELLOW}WARNING: This will drop all tables!${NC}"
read -p "Are you sure? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Rollback cancelled."
    exit 0
fi

echo ""
echo "Dropping tables..."

# Drop tables in reverse order (due to foreign key constraints if any)
PGPASSWORD=$DB_PASSWORD psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "DROP TABLE IF EXISTS balance_history CASCADE;"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Dropped: balance_history${NC}"
else
    echo -e "${RED}✗ Failed to drop: balance_history${NC}"
    exit 1
fi

PGPASSWORD=$DB_PASSWORD psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "DROP TABLE IF EXISTS trades CASCADE;"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Dropped: trades${NC}"
else
    echo -e "${RED}✗ Failed to drop: trades${NC}"
    exit 1
fi

echo ""
echo "=========================================="
echo -e "${GREEN}Rollback completed successfully!${NC}"
echo "=========================================="
