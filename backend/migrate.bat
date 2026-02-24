@echo off
echo.
echo ============================================
echo AI MMA Picks Competition Engine - Migration
echo ============================================
echo.
echo This script will run the database migration.
echo.
echo PREREQUISITE: PostgreSQL must be running on localhost:5432
echo.
echo OPTIONS:
echo   1. Sync Schema (Recommended - preserves data)
echo   2. Reset Database (Fast development - wipes data)
echo.
choice /C 12 /M "Choose migration option"

if errorlevel 2 goto reset_db
if errorlevel 1 goto sync_schema

:sync_schema
echo.
echo Running schema synchronization...
echo Command: npx prisma migrate dev --name sync_schema
echo.
call npx prisma migrate dev --name sync_schema
if %%errorlevel%% neq 0 (
    echo.
    echo ERROR: Schema synchronization failed!
    echo Make sure PostgreSQL is running on localhost:5432
    pause
    exit /b 1
)
goto generate_client

:reset_db
echo.
echo Resetting database...
echo Command: npx prisma migrate reset
echo.
call npx prisma migrate reset
if %%errorlevel%% neq 0 (
    echo.
    echo ERROR: Database reset failed!
    echo Make sure PostgreSQL is running on localhost:5432
    pause
    exit /b 1
)
goto generate_client

:generate_client
echo.
echo Regenerating Prisma client...
echo Command: npx prisma generate
echo.
call npx prisma generate
if %%errorlevel%% neq 0 (
    echo.
    echo ERROR: Client generation failed!
    pause
    exit /b 1
)

echo.
echo SUCCESS: Migration and client generation completed!
echo.
echo The system is now ready for testing.
echo.
pause
