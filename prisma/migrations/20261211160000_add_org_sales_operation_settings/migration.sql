-- Add opt-in sales and operations flags on Organization and kitchen routing flag on Order
ALTER TABLE "Organization" ADD COLUMN "salesEnabled" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Organization" ADD COLUMN "kdsEnabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Organization" ADD COLUMN "cashRegisterEnabled" BOOLEAN NOT NULL DEFAULT false;

-- Backfill existing organizations to keep current behavior enabled
UPDATE "Organization"
SET "salesEnabled" = true,
    "kdsEnabled" = true,
    "cashRegisterEnabled" = true;

-- Preserve per-order kitchen routing across setting changes
ALTER TABLE "Order" ADD COLUMN "routedToKitchen" BOOLEAN NOT NULL DEFAULT true;
