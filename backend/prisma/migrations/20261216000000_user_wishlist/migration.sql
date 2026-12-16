-- Move existing account wishlists to user ownership; guest-only legacy rows have no user to attach to.
CREATE TABLE "WishlistItem_new" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WishlistItem_new_pkey" PRIMARY KEY ("id")
);
INSERT INTO "WishlistItem_new" ("id", "userId", "productId", "createdAt")
SELECT gen_random_uuid()::text, u."id", i."productId", MIN(i."createdAt")
FROM "WishlistItem" i
JOIN "Wishlist" w ON w."id" = i."wishlistId"
JOIN "User" u ON u."customerId" = w."customerId"
GROUP BY u."id", i."productId";
-- Retain guest-token rows for an explicit future recovery path.
CREATE TABLE "LegacyGuestWishlist" AS
SELECT w."id" AS "wishlistId", w."guestTokenHash", i."productId", i."createdAt"
FROM "Wishlist" w JOIN "WishlistItem" i ON i."wishlistId" = w."id"
WHERE w."customerId" IS NULL AND w."guestTokenHash" IS NOT NULL;
DROP TABLE "WishlistItem";
DROP TABLE "Wishlist";
ALTER TABLE "WishlistItem_new" RENAME TO "WishlistItem";
ALTER TABLE "WishlistItem" RENAME CONSTRAINT "WishlistItem_new_pkey" TO "WishlistItem_pkey";
CREATE UNIQUE INDEX "WishlistItem_userId_productId_key" ON "WishlistItem"("userId", "productId");
CREATE INDEX "WishlistItem_productId_idx" ON "WishlistItem"("productId");
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WishlistItem" ADD CONSTRAINT "WishlistItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
