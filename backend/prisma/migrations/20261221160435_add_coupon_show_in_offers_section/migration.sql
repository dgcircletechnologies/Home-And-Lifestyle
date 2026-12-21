-- AlterTable
ALTER TABLE "Coupon" ADD COLUMN     "showInOffersSection" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "Coupon_showInOffersSection_lifecycle_enabled_startsAt_expir_idx" ON "Coupon"("showInOffersSection", "lifecycle", "enabled", "startsAt", "expiresAt");
