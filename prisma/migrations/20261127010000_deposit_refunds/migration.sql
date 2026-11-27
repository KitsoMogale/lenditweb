ALTER TYPE "DepositStatus" ADD VALUE 'REFUND_PENDING';
ALTER TABLE "SecurityDeposit" ADD COLUMN "refundReference" TEXT, ADD COLUMN "refundStatus" TEXT;
CREATE UNIQUE INDEX "SecurityDeposit_refundReference_key" ON "SecurityDeposit"("refundReference");
