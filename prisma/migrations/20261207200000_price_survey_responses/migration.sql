-- Anketa o cijenama rada (majstori upisuju svoje raspone cijena po stavkama iz lib/price-guide.ts)
CREATE TABLE IF NOT EXISTS "price_survey_responses" (
  "id" TEXT NOT NULL,
  "guide_slug" TEXT NOT NULL,
  "answers" JSONB NOT NULL,
  "min_callout" DOUBLE PRECISION,
  "city" TEXT,
  "comment" TEXT,
  "user_id" TEXT,
  "ip_hash" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "price_survey_responses_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "price_survey_responses_guide_slug_idx" ON "price_survey_responses"("guide_slug");
ALTER TABLE "price_survey_responses" ENABLE ROW LEVEL SECURITY;
