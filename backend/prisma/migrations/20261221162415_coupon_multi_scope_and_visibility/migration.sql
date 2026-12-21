-- CreateEnum
CREATE TYPE "CouponAppliesTo" AS ENUM ('ALL', 'CATEGORIES', 'PRODUCTS');

-- AlterTable
ALTER TABLE "Coupon" ADD COLUMN     "appliesTo" "CouponAppliesTo" NOT NULL DEFAULT 'ALL';
