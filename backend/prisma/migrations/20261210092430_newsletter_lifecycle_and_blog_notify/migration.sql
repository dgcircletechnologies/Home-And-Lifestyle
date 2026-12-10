-- AlterTable
ALTER TABLE "BlogPost"
ADD COLUMN "newsletterNotifiedAt" TIMESTAMP(3),
ADD COLUMN "newsletterNotifiedCount" INTEGER;

-- AlterTable
ALTER TABLE "NewsletterSubscriber"
ADD COLUMN "subscribedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "unsubscribedAt" TIMESTAMP(3),
ADD COLUMN "unsubscribeToken" TEXT;

-- Backfill existing subscribers with unique unsubscribe tokens
UPDATE "NewsletterSubscriber"
SET "unsubscribeToken" = gen_random_uuid()::text
WHERE "unsubscribeToken" IS NULL;

-- Make unsubscribeToken required and unique
ALTER TABLE "NewsletterSubscriber"
ALTER COLUMN "unsubscribeToken" SET NOT NULL;

CREATE UNIQUE INDEX "NewsletterSubscriber_unsubscribeToken_key" ON "NewsletterSubscriber"("unsubscribeToken");
