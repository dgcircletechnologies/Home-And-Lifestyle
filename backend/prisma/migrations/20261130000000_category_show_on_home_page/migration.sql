ALTER TABLE "Category" ADD COLUMN "showOnHomePage" BOOLEAN NOT NULL DEFAULT false;
CREATE INDEX "Category_showOnHomePage_idx" ON "Category"("showOnHomePage");
