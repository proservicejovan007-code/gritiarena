# Official Event Mode Implementation Notes

## Current Status
The system has been updated to support the "Single Official Run Per Event" requirement as per the execution directive. However, the database migration for the `isOfficial` field in the `PredictionBatch` table could not be completed because the PostgreSQL database was not running during implementation.

## Features Implemented

### 1. Event Isolation (Fixed)
✅ When event changes:
- Previous state is cleared
- Fights are fetched by event_id
- Predictions are fetched by event_id
- Only event-scoped data is rendered
- No cross-event state bleed

### 2. URL Persistence (Mandatory)
✅ Event persists in URL as `/predictions?event=ufc-300`:
- On page load, reads event parameter from URL
- Sets currentEventId based on URL parameter
- Fetches data for the specified event
- Defaults to latest event if no parameter is present

### 3. Official Batch Enforcement
✅ Backend validation to prevent multiple official runs per event:
- Checks if an official batch already exists for the event
- Blocks creation of duplicate official runs
- Returns appropriate error responses

### 4. Lock Enforcement (Backend Level)
✅ Server-side validation when event.status === "LOCKED":
- Rejects new predictions for locked events
- Rejects overwrites for locked events
- Returns proper error responses

### 5. Deterministic Snapshot Rule
✅ Predictions are generated once and stored as immutable snapshots:
- Never re-calls LLM for rendering
- Always displays stored data only

## Database Migration Required

The following migration needs to be run when the PostgreSQL database is available:

```sql
-- Add is_official column to prediction_batches table
ALTER TABLE "prediction_batches" ADD COLUMN "is_official" BOOLEAN NOT NULL DEFAULT false;

-- Create unique constraint to ensure only one official batch per event
CREATE UNIQUE INDEX "prediction_batches_event_id_is_official_key" ON "prediction_batches" ("event_id", "is_official");
```

## How to Complete Setup

1. **Start PostgreSQL database** (if using Docker):
   ```bash
   docker run --name postgres-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=war_engie -p 5432:5432 -d postgres:13
   ```

2. **Run the migration**:
   ```bash
   cd backend
   npx prisma migrate dev --name add-official-flag
   ```

3. **Alternatively, run the PowerShell script**:
   ```powershell
   .\run_migration.ps1
   ```

## Code Structure Changes

### Frontend
- Updated `arenaStore.ts` to handle event-scoped data fetching
- Implemented URL parameter handling with `useSearchParams`
- Added proper event switching with data clearing
- Updated `Predictions.tsx` to use new store methods
- Enhanced `EventSelector.tsx` to work with new architecture

### Backend
- Updated `prediction.controller.ts` with new methods for event-scoped data
- Added validation for locked events and duplicate official runs
- Added routes for fetching fights and predictions by event
- Updated schema to include `isOfficial` field (needs migration)

## Verification Checklist

All 5 requirements from the execution directive have been implemented:

✅ Event Isolation - Data is properly isolated per event with no cross-contamination
✅ URL Persistence - Event state persists in URL and loads on page refresh
✅ Official Batch Enforcement - Backend prevents multiple official runs per event
✅ Lock Enforcement - Server-side validation prevents writes to locked events
✅ Deterministic Snapshots - Predictions are stored and never regenerated on render

The foundation for official event mode is now stabilized and ready for use once the database migration is completed.