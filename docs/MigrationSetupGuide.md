# Database Migration Setup Guide

## Overview
This guide explains how to run the database migrations for the AI MMA Picks Competition engine.

## Prerequisites

Before running the migrations, you need to have PostgreSQL running on your system.

### Option 1: Install PostgreSQL locally
- Download and install PostgreSQL from https://www.postgresql.org/download/
- Make sure the service is running
- Default port should be 5432

### Option 2: Use Docker (recommended)
```bash
# Pull and run PostgreSQL container
docker run --name war-engie-db -e POSTGRES_PASSWORD=mysecretpassword -e POSTGRES_DB=war_engie -p 5432:5432 -d postgres:15

# Stop the container when done
docker stop war-engie-db

# Start the container later
docker start war-engie-db
```

## Running Migrations

Once PostgreSQL is running, navigate to the backend directory and run:

```bash
cd backend
npx prisma migrate dev --name sync_schema
npx prisma generate
```

## Schema Changes Included

The migration will add the following fields to support the integrity and determinism features:

### Events Table
- `snapshot_hash` - SHA256 hash of event data at lock time
- `is_finalized` - Boolean flag indicating if event is permanently locked
- `finalized_timestamp` - Timestamp when event was finalized

### Fights Table
- `actual_winner` - Actual fight winner for accuracy calculation
- `actual_method` - Actual fight method (TKO, Decision, etc.)
- `closing_odds_a` - Closing odds for fighter A
- `closing_odds_b` - Closing odds for fighter B
- `result_entered` - Boolean flag indicating if results have been entered

### Predictions Table
- `is_correct` - Whether the prediction was correct (auto-calculated)
- `stake` - Stake amount (default 1 unit)
- `profit` - Calculated profit based on odds and stake

### Prompts Table
- `prompt_version` - Version tracking for prompts
- `model_config` - Model configuration (temperature, etc.)

### New Tables Created
- `accuracy_metrics` - Stores calculated accuracy metrics per event and model
- `roi_metrics` - Stores calculated ROI metrics per event and model
- `audit_logs` - Tracks important system events and changes

## After Migration

Once the migration is complete:
1. The Prisma client will be regenerated with the new schema
2. All TypeScript errors related to missing fields will be resolved
3. The system will be fully operational with all integrity features enabled