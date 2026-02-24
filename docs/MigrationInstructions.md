# Database Migration Instructions

## Prerequisites

Before running the migration, you need to have PostgreSQL running on your system.

### Option 1: Install PostgreSQL locally
- Download and install PostgreSQL from https://www.postgresql.org/download/
- Make sure the service is running
- Default port should be 5432

### Option 2: Use Docker (recommended)
`ash
# Pull and run PostgreSQL container
docker run --name war-engie-db -e POSTGRES_PASSWORD=mysecretpassword -e POSTGRES_DB=war_engie -p 5432:5432 -d postgres:15

# Stop the container when done
docker stop war-engie-db

# Start the container later
docker start war-engie-db
`

## Running the Migration

Once PostgreSQL is running, you have two options:

### Option 1: Sync Schema (Recommended - preserves data)
1. Double-click on ackend\migrate.bat
2. Select option 1 when prompted
3. The script will run:
   - 
px prisma migrate dev --name sync_schema
   - 
px prisma generate

### Option 2: Reset Database (Fast development - wipes data)
1. Double-click on ackend\migrate.bat
2. Select option 2 when prompted
3. The script will run:
   - 
px prisma migrate reset
   - 
px prisma generate

## What the Migration Does

The migration will:
- Update database tables with all new columns needed for integrity features
- Create new tables (accuracy_metrics, roi_metrics, audit_logs)
- Regenerate the Prisma client to match the updated schema
- Resolve all TypeScript errors related to missing fields
- Enable all integrity and determinism features

## After Migration

Once the migration is complete:
1. The Prisma client will be regenerated with the new schema
2. All TypeScript errors related to missing fields will be resolved
3. The system will be fully operational with all integrity features enabled
4. You can start testing the AI MMA Picks Competition engine

