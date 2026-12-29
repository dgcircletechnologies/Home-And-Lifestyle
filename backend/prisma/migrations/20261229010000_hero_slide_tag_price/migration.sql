-- Nullable display metadata preserves every existing editorial hero slide.
ALTER TABLE "HeroSlide" ADD COLUMN "tag" TEXT;
ALTER TABLE "HeroSlide" ADD COLUMN "pricePaise" INTEGER;
ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_pricePaise_whole_inr_check"
  CHECK ("pricePaise" IS NULL OR ("pricePaise" > 0 AND "pricePaise" % 100 = 0));
