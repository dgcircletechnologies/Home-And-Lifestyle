ALTER TABLE "Coupon" ADD COLUMN "showInPopup" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "Coupon_showInPopup_lifecycle_enabled_startsAt_expiresAt_idx" ON "Coupon"("showInPopup", "lifecycle", "enabled", "startsAt", "expiresAt");
