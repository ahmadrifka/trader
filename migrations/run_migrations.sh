#!/bin/bash
# Migration Runner for Trading Dashboard
# Executes all SQL migrations in order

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
echo "Trading Dashboard - Database Migrations"
echo "=========================================="
echo ""
echo "Database: $DB_HOST:$DB_PORT/$DB_NAME"
echo "User: $DB_USER"
echo ""

# Check if psql is installed
if ! command -v psql &> /dev/null; then
    echo -e "${RED}Error: psql is not installed${NC}"
    exit 1
fi

# Get directory of this script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Run each migration file in order
for migration_file in "$SCRIPT_DIR"/*.sql; do
    if [ -f "$migration_file" ]; then
        filename=$(basename "$migration_file")
        echo -e "${YELLOW}Running migration: $filename${NC}"

        PGPASSWORD=$DB_PASSWORD psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -f "$migration_file"

        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓ Completed: $filename${NC}"
        else
            echo -e "${RED}✗ Failed: $filename${NC}"
            exit 1
        fi
        echo ""
    fi
done

echo "=========================================="
echo -e "${GREEN}All migrations completed successfully!${NC}"
echo "=========================================="
