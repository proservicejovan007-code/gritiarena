-- CreateTable
ALTER TABLE "prediction_batches" ADD COLUMN "is_official" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "prediction_batches_event_id_is_official_key" ON "prediction_batches" ("event_id", "is_official");