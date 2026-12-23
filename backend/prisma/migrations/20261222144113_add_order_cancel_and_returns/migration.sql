-- CreateEnum
CREATE TYPE "OrderRefundStatus" AS ENUM ('NONE', 'PENDING', 'PROCESSED');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "cancelNote" TEXT,
ADD COLUMN     "cancelReason" TEXT,
ADD COLUMN     "cancelledAt" TIMESTAMP(3),
ADD COLUMN     "cancelledBy" TEXT,
ADD COLUMN     "deliveredAt" TIMESTAMP(3),
ADD COLUMN     "refundAmountPaise" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "refundNote" TEXT,
ADD COLUMN     "refundReference" TEXT,
ADD COLUMN     "refundStatus" "OrderRefundStatus" NOT NULL DEFAULT 'NONE',
ADD COLUMN     "refundedAt" TIMESTAMP(3),
ADD COLUMN     "stockRestocked" BOOLEAN NOT NULL DEFAULT false;
