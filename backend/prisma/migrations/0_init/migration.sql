-- CreateTable
CREATE TABLE "fighters" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "division" TEXT NOT NULL,
    "record" TEXT NOT NULL,
    "stance" TEXT,
    "stats" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fighters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fights" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "fighter_a_id" TEXT NOT NULL,
    "fighter_b_id" TEXT NOT NULL,
    "moneyline_a" INTEGER,
    "moneyline_b" INTEGER,
    "implied_prob_a" DOUBLE PRECISION,
    "implied_prob_b" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fights_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_models" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "memory_limit" INTEGER NOT NULL DEFAULT 10,

    CONSTRAINT "ai_models_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prompts" (
    "id" TEXT NOT NULL,
    "model_id" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "template" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "prompts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prediction_batches" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "model_id" TEXT NOT NULL,
    "prompt_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "prediction_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "predictions" (
    "id" TEXT NOT NULL,
    "batch_id" TEXT NOT NULL,
    "fight_id" TEXT NOT NULL,
    "winner" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "confidence" INTEGER NOT NULL,
    "reasoning" TEXT NOT NULL,
    "is_strong" BOOLEAN NOT NULL DEFAULT false,
    "is_fade" BOOLEAN NOT NULL DEFAULT false,
    "input_snapshot" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "predictions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_logs" (
    "id" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "system_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "fighters_name_key" ON "fighters"("name");

-- CreateIndex
CREATE INDEX "fighters_name_idx" ON "fighters"("name");

-- CreateIndex
CREATE UNIQUE INDEX "fights_event_id_fighter_a_id_fighter_b_id_key" ON "fights"("event_id", "fighter_a_id", "fighter_b_id");

-- CreateIndex
CREATE UNIQUE INDEX "ai_models_key_key" ON "ai_models"("key");

-- CreateIndex
CREATE UNIQUE INDEX "prompts_model_id_version_key" ON "prompts"("model_id", "version");

-- CreateIndex
CREATE UNIQUE INDEX "predictions_batch_id_fight_id_key" ON "predictions"("batch_id", "fight_id");

-- AddForeignKey
ALTER TABLE "fights" ADD CONSTRAINT "fights_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fights" ADD CONSTRAINT "fights_fighter_a_id_fkey" FOREIGN KEY ("fighter_a_id") REFERENCES "fighters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fights" ADD CONSTRAINT "fights_fighter_b_id_fkey" FOREIGN KEY ("fighter_b_id") REFERENCES "fighters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prompts" ADD CONSTRAINT "prompts_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "ai_models"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prediction_batches" ADD CONSTRAINT "prediction_batches_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prediction_batches" ADD CONSTRAINT "prediction_batches_model_id_fkey" FOREIGN KEY ("model_id") REFERENCES "ai_models"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prediction_batches" ADD CONSTRAINT "prediction_batches_prompt_id_fkey" FOREIGN KEY ("prompt_id") REFERENCES "prompts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "predictions" ADD CONSTRAINT "predictions_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "prediction_batches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "predictions" ADD CONSTRAINT "predictions_fight_id_fkey" FOREIGN KEY ("fight_id") REFERENCES "fights"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ─── IMMUTABILITY RULES (MANUAL ADDITION) ──────────────────────
-- These PostgreSQL rules silently ignore UPDATE and DELETE operations
-- on the predictions table to ensure audit trail integrity.

CREATE RULE "prevent_prediction_update" AS
ON UPDATE TO "predictions"
DO INSTEAD NOTHING;

CREATE RULE "prevent_prediction_delete" AS
ON DELETE TO "predictions"
DO INSTEAD NOTHING;
