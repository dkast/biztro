-- CreateTable
CREATE TABLE "DailySalesClosing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organizationId" TEXT NOT NULL,
    "closingDate" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'MXN',
    "openingFloat" REAL NOT NULL DEFAULT 0,
    "recordedCashCollected" REAL NOT NULL DEFAULT 0,
    "cashPayouts" REAL NOT NULL DEFAULT 0,
    "expectedCash" REAL NOT NULL DEFAULT 0,
    "countedCash" REAL NOT NULL DEFAULT 0,
    "discrepancy" REAL NOT NULL DEFAULT 0,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "closedAt" DATETIME,
    "closedByUserId" TEXT,
    "closedByName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DailySalesClosing_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "DailySalesClosing_organizationId_closingDate_key" ON "DailySalesClosing"("organizationId", "closingDate");

-- CreateIndex
CREATE INDEX "DailySalesClosing_organizationId_status_closingDate_idx" ON "DailySalesClosing"("organizationId", "status", "closingDate");
