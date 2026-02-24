-- Add snapshot_hash to events table
ALTER TABLE "events" ADD COLUMN "snapshot_hash" TEXT;
ALTER TABLE "events" ADD COLUMN "is_finalized" BOOLEAN DEFAULT FALSE;
ALTER TABLE "events" ADD COLUMN "finalized_timestamp" TIMESTAMP(3);

-- Add result tracking fields to fights table
ALTER TABLE "fights" ADD COLUMN "actual_winner" TEXT;
ALTER TABLE "fights" ADD COLUMN "actual_method" TEXT;
ALTER TABLE "fights" ADD COLUMN "closing_odds_a" DOUBLE PRECISION;
ALTER TABLE "fights" ADD COLUMN "closing_odds_b" DOUBLE PRECISION;
ALTER TABLE "fights" ADD COLUMN "result_entered" BOOLEAN DEFAULT FALSE;

-- Add accuracy and ROI tracking to predictions table
ALTER TABLE "predictions" ADD COLUMN "is_correct" BOOLEAN;
ALTER TABLE "predictions" ADD COLUMN "stake" DOUBLE PRECISION DEFAULT 1.0;
ALTER TABLE "predictions" ADD COLUMN "profit" DOUBLE PRECISION;

-- Add prompt version tracking to prompts table
ALTER TABLE "prompts" ADD COLUMN "prompt_version" TEXT DEFAULT 'v1.0.0';
ALTER TABLE "prompts" ADD COLUMN "model_config" JSONB;

-- Create accuracy_metrics table
CREATE TABLE "accuracy_metrics" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "model_id" TEXT NOT NULL,
    "total_fights" INTEGER NOT NULL,
    "correct_picks" INTEGER NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "accuracy_metrics_pkey" PRIMARY KEY ("id")
);

-- Create roi_metrics table
CREATE TABLE "roi_metrics" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "model_id" TEXT NOT NULL,
    "total_staked" DOUBLE PRECISION NOT NULL,
    "total_profit" DOUBLE PRECISION NOT NULL,
    "roi" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "roi_metrics_pkey" PRIMARY KEY ("id")
);

-- Create audit_logs table
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "event_id" TEXT,
    "action" TEXT NOT NULL,
    "performed_by" TEXT NOT NULL DEFAULT 'system',
    "metadata" JSONB,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- Add foreign key constraints for new tables
ALTER TABLE "accuracy_metrics" ADD CONSTRAINT "accuracy_metrics_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "accuracy_metrics" ADD CONSTRAINT "accuracy_metrics_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "ai_models"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "roi_metrics" ADD CONSTRAINT "roi_metrics_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "roi_metrics" ADD CONSTRAINT "roi_metrics_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "ai_models"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Create unique indexes
CREATE UNIQUE INDEX "accuracy_metrics_event_id_model_id_key" ON "accuracy_metrics"("event_id", "model_id");
CREATE UNIQUE INDEX "roi_metrics_event_id_model_id_key" ON "roi_metrics"("event_id", "model_id");

