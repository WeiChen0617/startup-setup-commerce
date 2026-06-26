-- AlterTable
ALTER TABLE "Bundle" ADD COLUMN "aiCopyDraft" TEXT;
ALTER TABLE "Bundle" ADD COLUMN "audienceFit" TEXT;
ALTER TABLE "Bundle" ADD COLUMN "budgetPositioning" TEXT;
ALTER TABLE "Bundle" ADD COLUMN "displayCopy" TEXT;
ALTER TABLE "Bundle" ADD COLUMN "purchaseOrderNote" TEXT;
ALTER TABLE "Bundle" ADD COLUMN "sceneTags" TEXT;
ALTER TABLE "Bundle" ADD COLUMN "tier" TEXT;

-- AlterTable
ALTER TABLE "MockOrder" ADD COLUMN "budgetRange" TEXT;
ALTER TABLE "MockOrder" ADD COLUMN "operatorConclusion" TEXT;
ALTER TABLE "MockOrder" ADD COLUMN "operatorNote" TEXT;
ALTER TABLE "MockOrder" ADD COLUMN "preferenceTags" TEXT;
ALTER TABLE "MockOrder" ADD COLUMN "useCase" TEXT;

-- CreateTable
CREATE TABLE "ProductAlternative" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceProductId" TEXT NOT NULL,
    "alternativeProductId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "useCase" TEXT,
    "publicLabel" TEXT NOT NULL,
    "internalNote" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductAlternative_sourceProductId_fkey" FOREIGN KEY ("sourceProductId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProductAlternative_alternativeProductId_fkey" FOREIGN KEY ("alternativeProductId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SandboxAsset" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerType" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "usage" TEXT NOT NULL,
    "notes" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PromptTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "templateType" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_BundleProduct" (
    "bundleId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "purchaseOrder" INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY ("bundleId", "productId"),
    CONSTRAINT "BundleProduct_bundleId_fkey" FOREIGN KEY ("bundleId") REFERENCES "Bundle" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "BundleProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_BundleProduct" ("bundleId", "productId", "quantity") SELECT "bundleId", "productId", "quantity" FROM "BundleProduct";
DROP TABLE "BundleProduct";
ALTER TABLE "new_BundleProduct" RENAME TO "BundleProduct";
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "displayNameEn" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "recommendationReason" TEXT NOT NULL,
    "displayPricePence" INTEGER,
    "estimatedCostPence" INTEGER,
    "procurementPlatform" TEXT,
    "procurementSourceName" TEXT,
    "procurementUrl" TEXT,
    "supplierMoq" TEXT,
    "supplierShipFrom" TEXT,
    "supplierConfidence" TEXT NOT NULL DEFAULT 'unknown',
    "supplierCheckedAt" DATETIME,
    "supplierRiskTags" TEXT,
    "supplierNotes" TEXT,
    "ukReferencePricePence" INTEGER,
    "ukReferencePlatform" TEXT,
    "ukReferenceUrl" TEXT,
    "ukReferenceCheckedAt" DATETIME,
    "ukReferenceConfidence" TEXT NOT NULL DEFAULT 'unknown',
    "ukReferenceNotes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "curationStatus" TEXT NOT NULL DEFAULT 'candidate',
    "curationReason" TEXT,
    "rejectionReason" TEXT,
    "riskTags" TEXT,
    "internalConclusion" TEXT,
    "frontendTitle" TEXT,
    "frontendSubtitle" TEXT,
    "sceneFitDescription" TEXT,
    "problemSolved" TEXT,
    "audienceFit" TEXT,
    "audienceMisfit" TEXT,
    "setupRole" TEXT,
    "detailDescription" TEXT,
    "aiProductCopyDraft" TEXT,
    "aiCurationDraft" TEXT,
    "faqDraft" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Product" ("createdAt", "displayNameEn", "displayPricePence", "estimatedCostPence", "id", "imageUrl", "name", "notes", "procurementPlatform", "procurementSourceName", "procurementUrl", "recommendationReason", "shortDescription", "slug", "status", "ukReferencePricePence", "updatedAt") SELECT "createdAt", "displayNameEn", "displayPricePence", "estimatedCostPence", "id", "imageUrl", "name", "notes", "procurementPlatform", "procurementSourceName", "procurementUrl", "recommendationReason", "shortDescription", "slug", "status", "ukReferencePricePence", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "ProductAlternative_sourceProductId_alternativeProductId_key" ON "ProductAlternative"("sourceProductId", "alternativeProductId");

-- CreateIndex
CREATE UNIQUE INDEX "PromptTemplate_slug_key" ON "PromptTemplate"("slug");
