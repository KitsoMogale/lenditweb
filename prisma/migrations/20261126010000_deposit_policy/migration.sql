CREATE TYPE "DepositStatus" AS ENUM ('PENDING', 'VERIFIED', 'RELEASED', 'REFUNDED');
CREATE TABLE "SecurityDeposit" ("id" UUID NOT NULL, "renterId" UUID NOT NULL, "amountCents" INTEGER NOT NULL, "currency" TEXT NOT NULL DEFAULT 'ZAR', "status" "DepositStatus" NOT NULL DEFAULT 'PENDING', "provider" TEXT NOT NULL, "providerReference" TEXT NOT NULL, "verifiedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "SecurityDeposit_pkey" PRIMARY KEY ("id"), CONSTRAINT "SecurityDeposit_amount_check" CHECK ("amountCents" > 0), CONSTRAINT "SecurityDeposit_currency_check" CHECK ("currency" = 'ZAR'), CONSTRAINT "SecurityDeposit_verified_check" CHECK ("status" <> 'VERIFIED' OR "verifiedAt" IS NOT NULL));
ALTER TABLE "SecurityDeposit" ADD CONSTRAINT "SecurityDeposit_renterId_fkey" FOREIGN KEY ("renterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "SecurityDeposit_providerReference_key" ON "SecurityDeposit"("providerReference");
CREATE INDEX "SecurityDeposit_renterId_status_idx" ON "SecurityDeposit"("renterId", "status");
CREATE UNIQUE INDEX "Booking_one_active_per_renter" ON "Booking"("renterId") WHERE "status" IN ('REQUESTED', 'AWAITING_PAYMENT', 'PAID_CONFIRMED');

ALTER TABLE "Booking" ADD COLUMN "depositId" UUID;
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_depositId_fkey" FOREIGN KEY ("depositId") REFERENCES "SecurityDeposit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
