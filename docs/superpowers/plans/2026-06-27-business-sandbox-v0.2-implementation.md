# Business Sandbox v0.2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Business Sandbox v0.2: a programmer remote work desk curation sandbox that turns product candidates into approved products, budget bundles, public product detail pages, and richer purchase-intent feedback without adding real payment or logistics.

**Architecture:** Keep the existing monorepo split: shared DTOs in `packages/sandbox-contract`, Prisma/Nest REST APIs in `services/backend-service`, 2B curation workflows in `apps/2b-frontend`, and public scene/product experiences in `apps/2c-frontend`. v0.2 remains local-first and database-backed; the backend is the single source of truth and public APIs must filter internal supplier, cost, UK reference, risk, and AI-draft fields.

**Tech Stack:** pnpm workspace, TypeScript 5.5, NestJS 10, Prisma 5 with SQLite, Next.js 15 App Router, React 19, Jest/Supertest, Vitest/Testing Library.

---

## Scope Check

The v0.2 spec includes backend data, 2B operations, 2C presentation, AI prompt templates, lightweight assets, and purchase-intent feedback. These pieces are not independent products: they all depend on the same `Product` curation model, `Bundle` tier model, and public/private data boundary. Keep this as one vertical implementation plan, but implement it in P0/P1/P2 slices so each task produces testable software.

Do not implement real payment, real logistics, company registration, supplier API integration, AI API calls, file upload, RBAC, or multiple large product catalogs.

## Existing State to Preserve

- `main` already contains v0.1 and the v0.2 design commit.
- The user has local uncommitted document/config changes outside this plan:
  - `README.md`
  - `docs/README.md`
  - `docs/strategy/00_当前业务上下文.md`
  - `pnpm-workspace.yaml`
- Do not discard, overwrite, or stage those local changes unless the user explicitly asks.

## File Structure Map

### Shared contract

- Modify: `packages/sandbox-contract/src/index.ts`
  - Add v0.2 enums, admin/public DTO split, curation actions, assets, alternatives, prompt templates, bundle tiers, and purchase-intent feedback fields.

### Backend service

- Modify: `services/backend-service/prisma/schema.prisma`
  - Add Product curation fields, supplier judgment fields, UK reference fields, public content fields, bundle tier/content fields, mock-order feedback fields, product alternatives, assets, and prompt templates.
- Modify: `services/backend-service/prisma/seed.ts`
  - Seed one `programmer-remote-desk` scene, 10–20 products, Starter/Balanced/Pro bundles, product alternatives, assets, and prompt templates.
- Modify: `services/backend-service/src/sandbox/sandbox.service.ts`
  - Add admin product list/detail/update/actions, bundle tier editor methods, alternatives, assets, prompt rendering, public product detail, public filtering, and purchase-intent feedback support.
- Modify: `services/backend-service/src/sandbox/admin.controller.ts`
  - Add v0.2 admin endpoints.
- Modify: `services/backend-service/src/sandbox/public.controller.ts`
  - Add public product-detail endpoint and expanded purchase-intent input.
- Modify: `services/backend-service/test/sandbox.e2e-spec.ts`
  - Add failing tests first for v0.2 rules and endpoints.

### 2B frontend

- Modify: `apps/2b-frontend/src/lib/api.ts`
  - Add admin product, bundle, alternative, asset, prompt, and feedback clients.
- Create: `apps/2b-frontend/src/components/ProductCurationTable.tsx`
  - Product candidate pool table with filters and key commercial fields.
- Create: `apps/2b-frontend/src/components/ProductEditor.tsx`
  - Form for curation, supplier, UK reference, public copy, risk, AI draft, and status fields.
- Create: `apps/2b-frontend/src/components/ProductStatusActions.tsx`
  - Approve, Reject, Publish to 2C, Missing price, and Unavailable actions.
- Create: `apps/2b-frontend/src/components/BundleTierEditor.tsx`
  - Starter/Balanced/Pro editor with product selection, ordering, tags, copy, and total price preview.
- Create: `apps/2b-frontend/src/components/ProductAlternativeEditor.tsx`
  - Maintain product replacement relationships.
- Create: `apps/2b-frontend/src/components/AssetUrlEditor.tsx`
  - Maintain lightweight URL assets.
- Create: `apps/2b-frontend/src/components/PromptTemplatePanel.tsx`
  - Render and copy product/curation/bundle prompts; paste AI output into draft fields.
- Create: `apps/2b-frontend/src/components/MockOrderFeedbackPanel.tsx`
  - Display and edit budget, use case, preferences, operator note, and operator conclusion.
- Modify: `apps/2b-frontend/src/app/products/page.tsx`
  - Replace hard-coded test creation with the curation pool.
- Create: `apps/2b-frontend/src/app/products/[id]/page.tsx`
  - Product detail/editor route.
- Modify: `apps/2b-frontend/src/app/bundles/page.tsx`
  - Replace manual ID form with tier editor.
- Modify: `apps/2b-frontend/src/app/orders/page.tsx`
  - Add feedback filters and operator conclusion editing.
- Create tests under `apps/2b-frontend/src/components/__tests__/`.

### 2C frontend

- Modify: `apps/2c-frontend/src/lib/api.ts`
  - Add public product detail API and expanded purchase-intent input.
- Modify: `apps/2c-frontend/src/components/ProductPicker.tsx`
  - Use public-safe product DTO and link to product detail.
- Modify: `apps/2c-frontend/src/components/PurchaseIntentForm.tsx`
  - Add optional budget range, use case, and preference tags.
- Modify: `apps/2c-frontend/src/components/SceneSandboxClient.tsx`
  - Show tiered bundles, purchase order, scene tags, and detail links.
- Create: `apps/2c-frontend/src/components/BudgetBundleSection.tsx`
  - Starter/Balanced/Pro public bundle display.
- Create: `apps/2c-frontend/src/components/ProductDetailClient.tsx`
  - Public product detail experience with assets, fit copy, alternatives, and setup actions.
- Create: `apps/2c-frontend/src/app/products/[slug]/page.tsx`
  - Public product detail route.
- Create tests under `apps/2c-frontend/src/components/__tests__/`.

### Documentation

- Create: `docs/superpowers/reports/2026-06-27-business-sandbox-v0.2-verification.md`
  - Record automated checks, backend API smoke tests, and manual 2B/2C verification.

---

## Task 1: Extend the Shared Contract for v0.2

**Files:**
- Modify: `packages/sandbox-contract/src/index.ts`

- [ ] **Step 1: Replace the contract with v0.2 DTOs**

Use one public-safe product DTO and one admin product DTO. Public APIs must never expose supplier URLs, costs, UK reference values, risk tags, internal notes, or AI drafts.

Replace `packages/sandbox-contract/src/index.ts` with this contract structure:

```ts
export const SCENE_STATUSES = ["draft", "active", "inactive"] as const;
export type SceneStatus = (typeof SCENE_STATUSES)[number];

export const PRODUCT_STATUSES = [
  "draft",
  "active",
  "inactive",
  "missing_price",
  "unavailable",
] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const CURATION_STATUSES = ["candidate", "approved", "rejected"] as const;
export type CurationStatus = (typeof CURATION_STATUSES)[number];

export const ORDER_STATUSES = [
  "draft",
  "submitted",
  "reviewing",
  "sourcing",
  "confirmed",
  "cancelled",
  "completed",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const BUNDLE_TIERS = ["starter", "balanced", "pro"] as const;
export type BundleTier = (typeof BUNDLE_TIERS)[number];

export const SUPPLIER_CONFIDENCES = ["unknown", "low", "medium", "high"] as const;
export type SupplierConfidence = (typeof SUPPLIER_CONFIDENCES)[number];

export const ASSET_USAGES = [
  "product_image",
  "scene_image",
  "detail_image",
  "reference_image",
  "social_preview",
] as const;
export type AssetUsage = (typeof ASSET_USAGES)[number];

export const ASSET_OWNER_TYPES = ["product", "scene", "bundle"] as const;
export type AssetOwnerType = (typeof ASSET_OWNER_TYPES)[number];

export const PROMPT_TEMPLATE_TYPES = ["product_copy", "curation_judgment", "bundle_copy"] as const;
export type PromptTemplateType = (typeof PROMPT_TEMPLATE_TYPES)[number];

export interface SandboxAssetDto {
  id: string;
  ownerType: AssetOwnerType;
  ownerId: string;
  url: string;
  usage: AssetUsage;
  notes: string | null;
  sortOrder: number;
}

export interface ProductAlternativeDto {
  id: string;
  sourceProductId: string;
  alternativeProductId: string;
  reason: string;
  useCase: string | null;
  publicLabel: string;
  internalNote: string | null;
  alternativeProduct: PublicProductDto;
}

export interface PublicProductDto {
  id: string;
  slug: string;
  name: string;
  displayNameEn: string;
  imageUrl: string;
  shortDescription: string;
  recommendationReason: string;
  displayPricePence: number | null;
  status: ProductStatus;
  curationStatus: CurationStatus;
  frontendTitle: string | null;
  frontendSubtitle: string | null;
  sceneFitDescription: string | null;
  problemSolved: string | null;
  audienceFit: string | null;
  audienceMisfit: string | null;
  setupRole: string | null;
  detailDescription: string | null;
  assets: SandboxAssetDto[];
  alternatives: ProductAlternativeDto[];
}

export interface AdminProductDto extends PublicProductDto {
  estimatedCostPence: number | null;
  procurementPlatform: string | null;
  procurementSourceName: string | null;
  procurementUrl: string | null;
  supplierMoq: string | null;
  supplierShipFrom: string | null;
  supplierConfidence: SupplierConfidence;
  supplierCheckedAt: string | null;
  supplierRiskTags: string[];
  supplierNotes: string | null;
  ukReferencePricePence: number | null;
  ukReferencePlatform: string | null;
  ukReferenceUrl: string | null;
  ukReferenceCheckedAt: string | null;
  ukReferenceConfidence: SupplierConfidence;
  ukReferenceNotes: string | null;
  curationReason: string | null;
  rejectionReason: string | null;
  riskTags: string[];
  internalConclusion: string | null;
  aiProductCopyDraft: string | null;
  aiCurationDraft: string | null;
  faqDraft: string | null;
  notes: string | null;
}

export interface HotspotDto {
  id: string;
  title: string;
  description: string;
  xPercent: number;
  yPercent: number;
  products: PublicProductDto[];
  sortOrder: number;
  enabled: boolean;
}

export interface BundleProductDto extends PublicProductDto {
  quantity: number;
  purchaseOrder: number;
}

export interface BundleDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  tier: BundleTier | null;
  sceneTags: string[];
  budgetPositioning: string | null;
  audienceFit: string | null;
  purchaseOrderNote: string | null;
  displayCopy: string | null;
  products: BundleProductDto[];
  assets: SandboxAssetDto[];
  sortOrder: number;
  enabled: boolean;
}

export interface AdminBundleDto extends BundleDto {
  aiCopyDraft: string | null;
}

export interface SceneSummaryDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  status: SceneStatus;
  sortOrder: number;
}

export interface SceneDetailDto extends SceneSummaryDto {
  hotspots: HotspotDto[];
  bundles: BundleDto[];
  assets: SandboxAssetDto[];
}

export interface ProductDetailDto extends PublicProductDto {
  bundles: Array<Pick<BundleDto, "id" | "slug" | "title" | "tier" | "sceneTags">>;
}

export interface PurchaseIntentItemInput {
  productId: string;
  quantity: number;
}

export interface CreatePurchaseIntentInput {
  contactName?: string;
  contactEmail?: string;
  userNote?: string;
  budgetRange?: string;
  useCase?: string;
  preferenceTags?: string[];
  items: PurchaseIntentItemInput[];
}

export interface MockOrderItemSnapshot {
  productId: string;
  slug: string;
  displayNameEn: string;
  imageUrl: string;
  displayPricePence: number;
  quantity: number;
  recommendationReason: string;
  setupRole: string | null;
}

export interface MockOrderDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  items: MockOrderItemSnapshot[];
  totalPricePence: number;
  contactName: string | null;
  contactEmail: string | null;
  userNote: string | null;
  budgetRange: string | null;
  useCase: string | null;
  preferenceTags: string[];
  internalNote: string | null;
  operatorNote: string | null;
  operatorConclusion: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateMockOrderStatusInput {
  status: OrderStatus;
  internalNote?: string;
}

export interface UpdateMockOrderFeedbackInput {
  operatorNote?: string;
  operatorConclusion?: string;
}

export interface CreateProductInput {
  slug: string;
  name: string;
  displayNameEn: string;
  imageUrl: string;
  shortDescription: string;
  recommendationReason: string;
  displayPricePence?: number;
  estimatedCostPence?: number;
  procurementPlatform?: string;
  procurementSourceName?: string;
  procurementUrl?: string;
  supplierMoq?: string;
  supplierShipFrom?: string;
  supplierConfidence?: SupplierConfidence;
  supplierCheckedAt?: string;
  supplierRiskTags?: string[];
  supplierNotes?: string;
  ukReferencePricePence?: number;
  ukReferencePlatform?: string;
  ukReferenceUrl?: string;
  ukReferenceCheckedAt?: string;
  ukReferenceConfidence?: SupplierConfidence;
  ukReferenceNotes?: string;
  status: ProductStatus;
  curationStatus?: CurationStatus;
  curationReason?: string;
  rejectionReason?: string;
  riskTags?: string[];
  internalConclusion?: string;
  frontendTitle?: string;
  frontendSubtitle?: string;
  sceneFitDescription?: string;
  problemSolved?: string;
  audienceFit?: string;
  audienceMisfit?: string;
  setupRole?: string;
  detailDescription?: string;
  aiProductCopyDraft?: string;
  aiCurationDraft?: string;
  faqDraft?: string;
  notes?: string;
}

export type UpdateProductInput = Partial<CreateProductInput>;

export interface RejectProductInput {
  rejectionReason: string;
}

export interface CreateSceneInput {
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  status: SceneStatus;
  sortOrder?: number;
}

export interface CreateHotspotInput {
  sceneId: string;
  title: string;
  description: string;
  xPercent: number;
  yPercent: number;
  productIds: string[];
  sortOrder?: number;
  enabled?: boolean;
}

export interface BundleProductInput {
  productId: string;
  quantity: number;
  purchaseOrder?: number;
}

export interface CreateBundleInput {
  sceneId: string;
  slug: string;
  title: string;
  description: string;
  tier?: BundleTier;
  sceneTags?: string[];
  budgetPositioning?: string;
  audienceFit?: string;
  purchaseOrderNote?: string;
  displayCopy?: string;
  aiCopyDraft?: string;
  products: BundleProductInput[];
  sortOrder?: number;
  enabled?: boolean;
}

export type UpdateBundleInput = Partial<CreateBundleInput>;

export interface CreateProductAlternativeInput {
  sourceProductId: string;
  alternativeProductId: string;
  reason: string;
  useCase?: string;
  publicLabel: string;
  internalNote?: string;
}

export interface CreateAssetInput {
  ownerType: AssetOwnerType;
  ownerId: string;
  url: string;
  usage: AssetUsage;
  notes?: string;
  sortOrder?: number;
}

export type UpdateAssetInput = Partial<CreateAssetInput>;

export interface PromptTemplateDto {
  id: string;
  slug: string;
  title: string;
  templateType: PromptTemplateType;
  body: string;
  sortOrder: number;
  enabled: boolean;
}

export interface RenderPromptInput {
  productId?: string;
  bundleId?: string;
}

export interface RenderedPromptDto {
  template: PromptTemplateDto;
  prompt: string;
}
```

- [ ] **Step 2: Run contract typecheck**

Run:

```bash
pnpm --filter @startup-setup-commerce/sandbox-contract typecheck
```

Expected: PASS.

- [ ] **Step 3: Commit contract changes**

Run:

```bash
git add packages/sandbox-contract/src/index.ts
git commit -m "feat: extend sandbox contract for v0.2"
```

---

## Task 2: Add v0.2 Backend Schema, Migration, and Seed Data

**Files:**
- Modify: `services/backend-service/prisma/schema.prisma`
- Modify: `services/backend-service/prisma/seed.ts`

- [ ] **Step 1: Update the Prisma schema**

Modify `Product`, `Bundle`, `BundleProduct`, and `MockOrder`; add `ProductAlternative`, `SandboxAsset`, and `PromptTemplate`.

Use this schema shape:

```prisma
model Product {
  id                    String        @id @default(uuid())
  slug                  String        @unique
  name                  String
  displayNameEn         String
  imageUrl              String
  shortDescription      String
  recommendationReason  String
  displayPricePence     Int?
  estimatedCostPence    Int?
  procurementPlatform   String?
  procurementSourceName String?
  procurementUrl        String?
  supplierMoq           String?
  supplierShipFrom      String?
  supplierConfidence    String        @default("unknown")
  supplierCheckedAt     DateTime?
  supplierRiskTags      String?
  supplierNotes         String?
  ukReferencePricePence Int?
  ukReferencePlatform   String?
  ukReferenceUrl        String?
  ukReferenceCheckedAt  DateTime?
  ukReferenceConfidence String        @default("unknown")
  ukReferenceNotes      String?
  status                String        @default("draft")
  curationStatus        String        @default("candidate")
  curationReason        String?
  rejectionReason       String?
  riskTags              String?
  internalConclusion    String?
  frontendTitle         String?
  frontendSubtitle      String?
  sceneFitDescription   String?
  problemSolved         String?
  audienceFit           String?
  audienceMisfit        String?
  setupRole             String?
  detailDescription     String?
  aiProductCopyDraft    String?
  aiCurationDraft       String?
  faqDraft              String?
  notes                 String?
  hotspotLinks          HotspotProduct[]
  bundleLinks           BundleProduct[]
  alternativesFrom      ProductAlternative[] @relation("SourceProductAlternatives")
  alternativesTo        ProductAlternative[] @relation("AlternativeProductAlternatives")
  createdAt             DateTime      @default(now())
  updatedAt             DateTime      @updatedAt
}

model Bundle {
  id                  String          @id @default(uuid())
  sceneId             String
  scene               Scene           @relation(fields: [sceneId], references: [id], onDelete: Cascade)
  slug                String          @unique
  title               String
  description         String
  tier                String?
  sceneTags           String?
  budgetPositioning   String?
  audienceFit         String?
  purchaseOrderNote   String?
  displayCopy         String?
  aiCopyDraft         String?
  sortOrder           Int             @default(0)
  enabled             Boolean         @default(true)
  products            BundleProduct[]
  createdAt           DateTime        @default(now())
  updatedAt           DateTime        @updatedAt
}

model BundleProduct {
  bundleId      String
  productId     String
  quantity      Int     @default(1)
  purchaseOrder Int     @default(0)
  bundle        Bundle  @relation(fields: [bundleId], references: [id], onDelete: Cascade)
  product       Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@id([bundleId, productId])
}

model MockOrder {
  id                 String   @id @default(uuid())
  orderNumber        String   @unique
  status             String   @default("submitted")
  itemsSnapshot      String
  totalPricePence    Int
  contactName        String?
  contactEmail       String?
  userNote           String?
  budgetRange        String?
  useCase            String?
  preferenceTags     String?
  internalNote       String?
  operatorNote       String?
  operatorConclusion String?
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
}

model ProductAlternative {
  id                   String  @id @default(uuid())
  sourceProductId      String
  alternativeProductId String
  sourceProduct        Product @relation("SourceProductAlternatives", fields: [sourceProductId], references: [id], onDelete: Cascade)
  alternativeProduct   Product @relation("AlternativeProductAlternatives", fields: [alternativeProductId], references: [id], onDelete: Cascade)
  reason               String
  useCase              String?
  publicLabel          String
  internalNote         String?
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt

  @@unique([sourceProductId, alternativeProductId])
}

model SandboxAsset {
  id        String   @id @default(uuid())
  ownerType String
  ownerId   String
  url       String
  usage     String
  notes     String?
  sortOrder Int      @default(0)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model PromptTemplate {
  id           String   @id @default(uuid())
  slug         String   @unique
  title        String
  templateType String
  body         String
  sortOrder    Int      @default(0)
  enabled      Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

- [ ] **Step 2: Create the migration**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service exec prisma migrate dev --name business_sandbox_v0_2
```

Expected: Prisma creates a new migration under `services/backend-service/prisma/migrations/` and regenerates the client.

- [ ] **Step 3: Update seed data**

Modify `services/backend-service/prisma/seed.ts` so it deletes the new tables in dependency order, then seeds:

- One active `programmer-remote-desk` scene.
- 10–20 Product rows across keyboard, mouse, monitor stand, desk mat, lighting, cable management, laptop stand, webcam/light, storage, and ergonomic categories.
- A mix of `curationStatus` values:
  - Most seed products: `approved`
  - One seed product: `candidate`
  - One seed product: `rejected`
- A mix of `status` values:
  - Public products: `active`
  - One product: `missing_price`
  - One product: `unavailable`
- Three Bundles:
  - `programmer-starter`
  - `programmer-balanced`
  - `programmer-pro`
- ProductAlternative rows for at least three source products.
- SandboxAsset rows for at least one product, one bundle, and the scene.
- Three PromptTemplate rows:
  - `product-copy-basic`
  - `curation-judgment-basic`
  - `bundle-copy-basic`

Use JSON strings for list fields. Add local helpers:

```ts
function encodeList(values: string[]) {
  return JSON.stringify(values);
}

function checkedAt(date = "2026-06-27T00:00:00.000Z") {
  return new Date(date);
}
```

Seed products should include concrete commercial fields. Example seed object:

```ts
{
  slug: "compact-mechanical-keyboard",
  name: "紧凑机械键盘",
  displayNameEn: "Compact Mechanical Keyboard",
  imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3",
  shortDescription: "Small-footprint keyboard for compact developer desks.",
  recommendationReason: "Creates the strongest perceived upgrade for a programmer desk.",
  displayPricePence: 4999,
  estimatedCostPence: 1800,
  procurementPlatform: "1688",
  procurementSourceName: "Example 1688 keyboard supplier",
  procurementUrl: "https://example.com/procurement/keyboard",
  supplierMoq: "2 pieces",
  supplierShipFrom: "Shenzhen",
  supplierConfidence: "medium",
  supplierCheckedAt: checkedAt(),
  supplierRiskTags: encodeList(["switch-options", "layout-confusion"]),
  supplierNotes: "Check ISO/ANSI layout expectation before publishing real stock.",
  ukReferencePricePence: 7999,
  ukReferencePlatform: "Amazon UK",
  ukReferenceUrl: "https://example.com/uk-reference/keyboard",
  ukReferenceCheckedAt: checkedAt(),
  ukReferenceConfidence: "medium",
  ukReferenceNotes: "Comparable compact mechanical keyboards with UK delivery.",
  status: "active",
  curationStatus: "approved",
  curationReason: "High-perceived-value category with strong scene fit.",
  riskTags: encodeList(["layout", "noise"]),
  internalConclusion: "Use as the hero item in Balanced and Pro bundles.",
  frontendTitle: "Compact mechanical keyboard for focused coding",
  frontendSubtitle: "A small footprint upgrade that makes the desk feel intentional.",
  sceneFitDescription: "Improves typing feel while leaving more room for mouse movement and notes.",
  problemSolved: "A full-size keyboard can dominate a small rental desk.",
  audienceFit: "Remote developers who want a desk upgrade without buying a new desk.",
  audienceMisfit: "Users who need a numpad every day.",
  setupRole: "Hero input device",
  detailDescription: "Use this as the main perceived upgrade in a programmer desk setup.",
  aiProductCopyDraft: "Compact, tactile, and easy to explain as a desk upgrade.",
  aiCurationDraft: "Likely worth approving because it combines utility, identity, and value perception.",
  faqDraft: "Q: Is it loud? A: Switch choice matters; prefer quieter options for shared flats.",
  notes: "Seed item for v0.2 curation flow."
}
```

- [ ] **Step 4: Run backend generation and tests**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service prisma:generate
pnpm --filter @startup-setup-commerce/backend-service test
```

Expected: Existing v0.1 tests may fail until Task 3 updates the expected DTOs and Task 4 implements mappings. The Prisma client generation must pass.

- [ ] **Step 5: Commit schema and seed updates**

Run:

```bash
git add services/backend-service/prisma/schema.prisma services/backend-service/prisma/seed.ts services/backend-service/prisma/migrations
git commit -m "feat: add v0.2 sandbox data model"
```

---

## Task 3: Add Backend v0.2 API Tests Before Implementation

**Files:**
- Modify: `services/backend-service/test/sandbox.e2e-spec.ts`

- [ ] **Step 1: Add tests for public filtering and public product details**

Append tests that verify public APIs include only approved active products and do not leak internal fields:

```ts
it("filters public scene products to approved active products", async () => {
  const response = await request(app.getHttpServer())
    .get("/public/scenes/programmer-remote-desk")
    .expect(200);

  const products = response.body.hotspots.flatMap((hotspot: { products: unknown[] }) => hotspot.products);

  expect(products.length).toBeGreaterThan(0);
  for (const product of products as Array<Record<string, unknown>>) {
    expect(product.curationStatus).toBe("approved");
    expect(product.status).toBe("active");
    expect(product).not.toHaveProperty("procurementUrl");
    expect(product).not.toHaveProperty("estimatedCostPence");
    expect(product).not.toHaveProperty("ukReferencePricePence");
    expect(product).not.toHaveProperty("supplierRiskTags");
  }
});

it("returns public product details with assets, alternatives, and bundle membership", async () => {
  const response = await request(app.getHttpServer())
    .get("/public/products/compact-mechanical-keyboard")
    .expect(200);

  expect(response.body).toMatchObject({
    slug: "compact-mechanical-keyboard",
    curationStatus: "approved",
    status: "active",
  });
  expect(response.body.assets.length).toBeGreaterThanOrEqual(1);
  expect(response.body.bundles.length).toBeGreaterThanOrEqual(1);
  expect(response.body).not.toHaveProperty("procurementUrl");
  expect(response.body).not.toHaveProperty("ukReferencePricePence");
});
```

- [ ] **Step 2: Add tests for admin product curation actions**

Append tests:

```ts
it("lists admin products with curation fields and supplier judgment fields", async () => {
  const response = await request(app.getHttpServer()).get("/admin/products").expect(200);

  expect(response.body.length).toBeGreaterThanOrEqual(10);
  expect(response.body[0]).toHaveProperty("curationStatus");
  expect(response.body[0]).toHaveProperty("supplierConfidence");
  expect(response.body[0]).toHaveProperty("ukReferencePlatform");
});

it("approves, rejects, and publishes products with explicit rules", async () => {
  const createResponse = await request(app.getHttpServer())
    .post("/admin/products")
    .send({
      slug: "test-candidate-laptop-stand",
      name: "笔记本支架",
      displayNameEn: "Test Candidate Laptop Stand",
      imageUrl: "https://example.com/laptop-stand.jpg",
      shortDescription: "Raises a laptop for better posture.",
      recommendationReason: "Useful for small developer desks.",
      displayPricePence: 2199,
      estimatedCostPence: 700,
      status: "draft",
      curationStatus: "candidate",
    })
    .expect(201);

  const productId = createResponse.body.id;

  await request(app.getHttpServer())
    .post(`/admin/products/${productId}/reject`)
    .send({ rejectionReason: "Supplier link is too weak for this test item." })
    .expect(200);

  await request(app.getHttpServer()).post(`/admin/products/${productId}/publish`).expect(400);

  await request(app.getHttpServer()).post(`/admin/products/${productId}/approve`).expect(200);

  const publishResponse = await request(app.getHttpServer())
    .post(`/admin/products/${productId}/publish`)
    .expect(200);

  expect(publishResponse.body).toMatchObject({
    id: productId,
    curationStatus: "approved",
    status: "active",
  });
});
```

- [ ] **Step 3: Add tests for bundles, alternatives, assets, prompts, and feedback**

Append tests:

```ts
it("updates a tiered bundle with tags and purchase order", async () => {
  const productsResponse = await request(app.getHttpServer()).get("/admin/products").expect(200);
  const productId = productsResponse.body.find(
    (product: { curationStatus: string; status: string }) =>
      product.curationStatus === "approved" && product.status === "active",
  ).id;

  const bundlesResponse = await request(app.getHttpServer()).get("/admin/bundles").expect(200);
  const starterBundle = bundlesResponse.body.find((bundle: { tier: string }) => bundle.tier === "starter");

  const updateResponse = await request(app.getHttpServer())
    .patch(`/admin/bundles/${starterBundle.id}`)
    .send({
      sceneTags: ["coding focus", "small room friendly"],
      products: [{ productId, quantity: 1, purchaseOrder: 1 }],
      displayCopy: "A low-friction starting setup for remote coding.",
    })
    .expect(200);

  expect(updateResponse.body.sceneTags).toContain("coding focus");
  expect(updateResponse.body.products[0]).toMatchObject({ productId, purchaseOrder: 1 });
});

it("creates product alternatives and lightweight assets", async () => {
  const productsResponse = await request(app.getHttpServer()).get("/admin/products").expect(200);
  const approvedProducts = productsResponse.body.filter(
    (product: { curationStatus: string; status: string }) =>
      product.curationStatus === "approved" && product.status === "active",
  );

  const alternativeResponse = await request(app.getHttpServer())
    .post("/admin/product-alternatives")
    .send({
      sourceProductId: approvedProducts[0].id,
      alternativeProductId: approvedProducts[1].id,
      reason: "Both solve the same compact-desk problem.",
      useCase: "small room",
      publicLabel: "Also fits this setup",
      internalNote: "Use when the hero item is unavailable.",
    })
    .expect(201);

  expect(alternativeResponse.body.publicLabel).toBe("Also fits this setup");

  const assetResponse = await request(app.getHttpServer())
    .post("/admin/assets")
    .send({
      ownerType: "product",
      ownerId: approvedProducts[0].id,
      url: "https://example.com/product-detail.jpg",
      usage: "detail_image",
      notes: "Detail image for product page.",
      sortOrder: 2,
    })
    .expect(201);

  expect(assetResponse.body).toMatchObject({
    ownerType: "product",
    usage: "detail_image",
  });
});

it("renders prompt templates and stores purchase-intent feedback fields", async () => {
  const templatesResponse = await request(app.getHttpServer()).get("/admin/prompt-templates").expect(200);
  const productTemplate = templatesResponse.body.find(
    (template: { templateType: string }) => template.templateType === "product_copy",
  );

  const productsResponse = await request(app.getHttpServer()).get("/admin/products").expect(200);
  const productId = productsResponse.body[0].id;

  const promptResponse = await request(app.getHttpServer())
    .post(`/admin/prompt-templates/${productTemplate.id}/render`)
    .send({ productId })
    .expect(200);

  expect(promptResponse.body.prompt).toContain(productsResponse.body[0].displayNameEn);

  const orderResponse = await request(app.getHttpServer())
    .post("/public/purchase-intents")
    .send({
      budgetRange: "under-100",
      useCase: "remote work",
      preferenceTags: ["small room", "quiet typing"],
      items: [{ productId, quantity: 1 }],
    })
    .expect(201);

  expect(orderResponse.body).toMatchObject({
    budgetRange: "under-100",
    useCase: "remote work",
  });
  expect(orderResponse.body.preferenceTags).toContain("small room");

  const feedbackResponse = await request(app.getHttpServer())
    .patch(`/admin/mock-orders/${orderResponse.body.id}/operator-feedback`)
    .send({
      operatorNote: "This lead is useful for Starter bundle tuning.",
      operatorConclusion: "Prioritize quiet keyboard alternatives.",
    })
    .expect(200);

  expect(feedbackResponse.body.operatorConclusion).toBe("Prioritize quiet keyboard alternatives.");
});
```

- [ ] **Step 4: Run backend tests to verify failure**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service test
```

Expected: FAIL because v0.2 endpoints, mappings, and DTO fields are not implemented yet.

- [ ] **Step 5: Commit failing tests**

Run:

```bash
git add services/backend-service/test/sandbox.e2e-spec.ts
git commit -m "test: specify business sandbox v0.2 backend behavior"
```

---

## Task 4: Implement Backend v0.2 APIs and Mapping Rules

**Files:**
- Modify: `services/backend-service/src/sandbox/sandbox.service.ts`
- Modify: `services/backend-service/src/sandbox/admin.controller.ts`
- Modify: `services/backend-service/src/sandbox/public.controller.ts`

- [ ] **Step 1: Add parsing and validation helpers**

Add helpers in `sandbox.service.ts`:

```ts
private encodeStringList(values: string[] | undefined | null): string | null {
  if (!values || values.length === 0) {
    return null;
  }

  return JSON.stringify(values.map((value) => value.trim()).filter(Boolean));
}

private parseStringList(value: string | null): string[] {
  if (!value) {
    return [];
  }

  const parsed = JSON.parse(value) as unknown;
  if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== "string")) {
    throw new InternalServerErrorException("Stored string list is malformed.");
  }

  return parsed;
}

private optionalDate(value: unknown, fieldName: string): Date | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    throw new BadRequestException(`${fieldName} must be an ISO date string when provided.`);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new BadRequestException(`${fieldName} must be a valid ISO date string.`);
  }

  return parsed;
}
```

Add enum parsers for curation status, bundle tier, supplier confidence, asset usage, asset owner type, and prompt template type.

- [ ] **Step 2: Implement public-safe product mapping**

Add `toPublicProductDto(product, assets, alternatives)` that maps only public fields:

```ts
private toPublicProductDto(
  product: Product,
  assets: SandboxAssetDto[] = [],
  alternatives: ProductAlternativeDto[] = [],
): PublicProductDto {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    displayNameEn: product.displayNameEn,
    imageUrl: product.imageUrl,
    shortDescription: product.shortDescription,
    recommendationReason: product.recommendationReason,
    displayPricePence: product.displayPricePence,
    status: this.toProductStatus(product.status),
    curationStatus: this.toCurationStatus(product.curationStatus),
    frontendTitle: product.frontendTitle,
    frontendSubtitle: product.frontendSubtitle,
    sceneFitDescription: product.sceneFitDescription,
    problemSolved: product.problemSolved,
    audienceFit: product.audienceFit,
    audienceMisfit: product.audienceMisfit,
    setupRole: product.setupRole,
    detailDescription: product.detailDescription,
    assets,
    alternatives,
  };
}
```

Add `toAdminProductDto(product, assets, alternatives)` that spreads the public DTO and adds internal fields.

- [ ] **Step 3: Update public scene filtering**

In `getPublicScene`, include only products with:

```ts
where: {
  product: {
    curationStatus: "approved",
    status: "active",
  },
}
```

For bundles, return only public-displayable products. If a bundle has zero public-displayable products, omit it from the public response.

- [ ] **Step 4: Implement admin product endpoints**

Add service methods:

```ts
async listAdminProducts(filters: { curationStatus?: string; status?: string }): Promise<AdminProductDto[]>
async getAdminProduct(productId: string): Promise<AdminProductDto>
async updateProduct(productId: string, input: UpdateProductInput): Promise<AdminProductDto>
async approveProduct(productId: string): Promise<AdminProductDto>
async rejectProduct(productId: string, input: RejectProductInput): Promise<AdminProductDto>
async publishProduct(productId: string): Promise<AdminProductDto>
```

Rules:

- `approveProduct` sets `curationStatus` to `approved` and clears `rejectionReason`.
- `rejectProduct` requires non-empty `rejectionReason`, sets `curationStatus` to `rejected`, and sets `status` to `inactive`.
- `publishProduct` rejects products whose `curationStatus` is `rejected`; otherwise sets `curationStatus` to `approved` and `status` to `active`.

Add controller routes:

```ts
@Get("products")
listProducts(@Query("curationStatus") curationStatus?: string, @Query("status") status?: string)

@Get("products/:id")
getProduct(@Param("id") id: string)

@Patch("products/:id")
updateProduct(@Param("id") id: string, @Body() input: UpdateProductInput)

@Post("products/:id/approve")
approveProduct(@Param("id") id: string)

@Post("products/:id/reject")
rejectProduct(@Param("id") id: string, @Body() input: RejectProductInput)

@Post("products/:id/publish")
publishProduct(@Param("id") id: string)
```

- [ ] **Step 5: Implement bundle, alternative, asset, prompt, and feedback endpoints**

Add service methods and controller routes:

```ts
GET /admin/bundles
PATCH /admin/bundles/:id
POST /admin/product-alternatives
DELETE /admin/product-alternatives/:id
POST /admin/assets
PATCH /admin/assets/:id
DELETE /admin/assets/:id
GET /admin/prompt-templates
POST /admin/prompt-templates/:id/render
PATCH /admin/mock-orders/:id/operator-feedback
GET /public/products/:slug
```

Prompt rendering should replace these tokens when present:

```text
{{product.displayNameEn}}
{{product.sceneFitDescription}}
{{product.displayPricePence}}
{{product.ukReferencePricePence}}
{{bundle.title}}
{{bundle.tier}}
{{bundle.displayCopy}}
```

If a required product or bundle is missing, return 404.

- [ ] **Step 6: Extend purchase-intent handling**

Update `createPurchaseIntent` to accept `budgetRange`, `useCase`, and `preferenceTags`.

Rules:

- All three new fields are optional.
- `budgetRange` and `useCase` are strings when provided.
- `preferenceTags` is an array of non-empty strings when provided.
- Stored `preferenceTags` uses JSON string format.
- `MockOrderItemSnapshot` must not include procurement, supplier, or UK reference fields.

- [ ] **Step 7: Run backend tests**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service test
pnpm --filter @startup-setup-commerce/backend-service typecheck
```

Expected: PASS.

- [ ] **Step 8: Commit backend implementation**

Run:

```bash
git add services/backend-service/src/sandbox services/backend-service/test/sandbox.e2e-spec.ts
git commit -m "feat: implement business sandbox v0.2 backend APIs"
```

---

## Task 5: Build the 2B Product Curation Pool

**Files:**
- Modify: `apps/2b-frontend/src/lib/api.ts`
- Create: `apps/2b-frontend/src/components/ProductCurationTable.tsx`
- Create: `apps/2b-frontend/src/components/ProductStatusActions.tsx`
- Create: `apps/2b-frontend/src/components/ProductEditor.tsx`
- Create: `apps/2b-frontend/src/components/__tests__/ProductStatusActions.test.tsx`
- Create: `apps/2b-frontend/src/components/__tests__/ProductCurationTable.test.tsx`
- Modify: `apps/2b-frontend/src/app/products/page.tsx`
- Create: `apps/2b-frontend/src/app/products/[id]/page.tsx`

- [ ] **Step 1: Write ProductStatusActions tests**

Create `apps/2b-frontend/src/components/__tests__/ProductStatusActions.test.tsx`:

```tsx
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProductStatusActions } from "../ProductStatusActions";

describe("ProductStatusActions", () => {
  afterEach(() => cleanup());

  it("publishes through the provided callback", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();

    render(
      <ProductStatusActions
        disabled={false}
        onApprove={vi.fn()}
        onReject={vi.fn()}
        onPublish={onPublish}
        onSetMissingPrice={vi.fn()}
        onSetUnavailable={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Publish to 2C" }));

    expect(onPublish).toHaveBeenCalledTimes(1);
  });

  it("requires a rejection reason before calling onReject", async () => {
    const user = userEvent.setup();
    const onReject = vi.fn();

    render(
      <ProductStatusActions
        disabled={false}
        onApprove={vi.fn()}
        onReject={onReject}
        onPublish={vi.fn()}
        onSetMissingPrice={vi.fn()}
        onSetUnavailable={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Reject" }));
    expect(onReject).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a rejection reason.");

    await user.type(screen.getByLabelText("Rejection reason"), "Supplier risk is too high.");
    await user.click(screen.getByRole("button", { name: "Reject" }));

    expect(onReject).toHaveBeenCalledWith("Supplier risk is too high.");
  });
});
```

- [ ] **Step 2: Run the test to verify failure**

Run:

```bash
pnpm --filter @startup-setup-commerce/2b-frontend test -- ProductStatusActions
```

Expected: FAIL because `ProductStatusActions` does not exist.

- [ ] **Step 3: Implement 2B API clients**

Add to `apps/2b-frontend/src/lib/api.ts`:

```ts
import type {
  AdminProductDto,
  RejectProductInput,
  UpdateProductInput,
} from "@startup-setup-commerce/sandbox-contract";

export function listAdminProducts(params: { curationStatus?: string; status?: string } = {}) {
  const searchParams = new URLSearchParams();
  if (params.curationStatus) searchParams.set("curationStatus", params.curationStatus);
  if (params.status) searchParams.set("status", params.status);
  const query = searchParams.toString();

  return fetchJson<AdminProductDto[]>(`/admin/products${query ? `?${query}` : ""}`);
}

export function getAdminProduct(productId: string) {
  return fetchJson<AdminProductDto>(`/admin/products/${encodeURIComponent(productId)}`);
}

export function updateProduct(productId: string, input: UpdateProductInput) {
  return fetchJson<AdminProductDto>(`/admin/products/${encodeURIComponent(productId)}`, {
    body: JSON.stringify(input),
    method: "PATCH",
  });
}

export function approveProduct(productId: string) {
  return fetchJson<AdminProductDto>(`/admin/products/${encodeURIComponent(productId)}/approve`, {
    method: "POST",
  });
}

export function rejectProduct(productId: string, input: RejectProductInput) {
  return fetchJson<AdminProductDto>(`/admin/products/${encodeURIComponent(productId)}/reject`, {
    body: JSON.stringify(input),
    method: "POST",
  });
}

export function publishProduct(productId: string) {
  return fetchJson<AdminProductDto>(`/admin/products/${encodeURIComponent(productId)}/publish`, {
    method: "POST",
  });
}
```

- [ ] **Step 4: Implement ProductStatusActions**

Create `apps/2b-frontend/src/components/ProductStatusActions.tsx`:

```tsx
"use client";

import { useState } from "react";

interface ProductStatusActionsProps {
  disabled: boolean;
  onApprove: () => Promise<void> | void;
  onReject: (reason: string) => Promise<void> | void;
  onPublish: () => Promise<void> | void;
  onSetMissingPrice: () => Promise<void> | void;
  onSetUnavailable: () => Promise<void> | void;
}

export function ProductStatusActions({
  disabled,
  onApprove,
  onReject,
  onPublish,
  onSetMissingPrice,
  onSetUnavailable,
}: ProductStatusActionsProps) {
  const [rejectionReason, setRejectionReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handleReject() {
    const trimmedReason = rejectionReason.trim();

    if (!trimmedReason) {
      setError("Enter a rejection reason.");
      return;
    }

    setError(null);
    await onReject(trimmedReason);
  }

  return (
    <section style={{ border: "1px solid #d4d4d8", borderRadius: "14px", padding: "16px" }}>
      <h2>Product status actions</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
        <button disabled={disabled} onClick={onApprove} type="button">Approve</button>
        <button disabled={disabled} onClick={onPublish} type="button">Publish to 2C</button>
        <button disabled={disabled} onClick={onSetMissingPrice} type="button">Mark missing price</button>
        <button disabled={disabled} onClick={onSetUnavailable} type="button">Mark unavailable</button>
      </div>
      <label style={{ display: "grid", gap: "4px", marginTop: "12px" }}>
        <span>Rejection reason</span>
        <textarea
          onChange={(event) => setRejectionReason(event.target.value)}
          value={rejectionReason}
        />
      </label>
      <button disabled={disabled} onClick={handleReject} type="button">Reject</button>
      {error ? <p role="alert" style={{ color: "#b91c1c" }}>{error}</p> : null}
    </section>
  );
}
```

- [ ] **Step 5: Implement ProductCurationTable and ProductEditor**

`ProductCurationTable` should render name, curation status, public status, display price, cost, UK reference price, supplier confidence, and a link to `/products/:id`.

`ProductEditor` should be a client form that edits these fields:

- `displayNameEn`
- `shortDescription`
- `recommendationReason`
- `displayPricePence`
- `estimatedCostPence`
- `procurementPlatform`
- `procurementSourceName`
- `procurementUrl`
- `supplierConfidence`
- `supplierMoq`
- `supplierShipFrom`
- `supplierNotes`
- `ukReferencePricePence`
- `ukReferencePlatform`
- `ukReferenceUrl`
- `curationReason`
- `internalConclusion`
- `frontendTitle`
- `frontendSubtitle`
- `sceneFitDescription`
- `problemSolved`
- `audienceFit`
- `audienceMisfit`
- `setupRole`
- `detailDescription`
- `aiProductCopyDraft`
- `aiCurationDraft`
- `faqDraft`

Convert money inputs from pounds text to pence integers before calling `updateProduct`.

- [ ] **Step 6: Wire product pages**

Modify `apps/2b-frontend/src/app/products/page.tsx` to call `listAdminProducts()` and render `ProductCurationTable`.

Create `apps/2b-frontend/src/app/products/[id]/page.tsx` to call `getAdminProduct(params.id)`, render `ProductEditor`, and render `ProductStatusActions`.

- [ ] **Step 7: Run 2B tests and typecheck**

Run:

```bash
pnpm --filter @startup-setup-commerce/2b-frontend test
pnpm --filter @startup-setup-commerce/2b-frontend typecheck
```

Expected: PASS.

- [ ] **Step 8: Commit 2B product curation pool**

Run:

```bash
git add apps/2b-frontend/src
git commit -m "feat: add product curation console"
```

---

## Task 6: Build 2B Bundle, Alternative, Asset, Prompt, and Feedback Workflows

**Files:**
- Modify: `apps/2b-frontend/src/lib/api.ts`
- Create: `apps/2b-frontend/src/components/BundleTierEditor.tsx`
- Create: `apps/2b-frontend/src/components/ProductAlternativeEditor.tsx`
- Create: `apps/2b-frontend/src/components/AssetUrlEditor.tsx`
- Create: `apps/2b-frontend/src/components/PromptTemplatePanel.tsx`
- Create: `apps/2b-frontend/src/components/MockOrderFeedbackPanel.tsx`
- Modify: `apps/2b-frontend/src/app/bundles/page.tsx`
- Modify: `apps/2b-frontend/src/app/orders/page.tsx`

- [ ] **Step 1: Add 2B API clients**

Add clients for:

```ts
listAdminBundles()
updateBundle(bundleId, input)
createProductAlternative(input)
deleteProductAlternative(alternativeId)
createAsset(input)
updateAsset(assetId, input)
deleteAsset(assetId)
listPromptTemplates()
renderPrompt(templateId, input)
updateMockOrderFeedback(orderId, input)
```

Use the DTOs from `@startup-setup-commerce/sandbox-contract`.

- [ ] **Step 2: Implement BundleTierEditor**

Create a client component that:

- Receives `bundles` and `products`.
- Groups bundles by `starter`, `balanced`, and `pro`.
- Lets the operator choose approved products from a `<select>`.
- Lets the operator enter quantity and purchase order.
- Calls `updateBundle`.
- Shows total display price using existing `formatGbp`.

Test expectation:

```tsx
expect(screen.getByText("Starter")).toBeInTheDocument();
expect(screen.getByLabelText("Product")).toBeInTheDocument();
expect(screen.getByRole("button", { name: "Save bundle" })).toBeInTheDocument();
```

- [ ] **Step 3: Implement alternative, asset, and prompt panels**

`ProductAlternativeEditor` must create a relationship with `sourceProductId`, `alternativeProductId`, `reason`, `useCase`, `publicLabel`, and `internalNote`.

`AssetUrlEditor` must create and list URL assets with owner type, usage, URL, notes, and sort order.

`PromptTemplatePanel` must:

- Fetch templates.
- Render a selected template with `productId` or `bundleId`.
- Copy the rendered prompt with `navigator.clipboard.writeText`.
- Provide a textarea for the operator to paste AI output.
- Call `updateProduct` or `updateBundle` to save the pasted output into the matching AI draft field.

- [ ] **Step 4: Implement MockOrderFeedbackPanel**

Enhance order display to show:

- `budgetRange`
- `useCase`
- `preferenceTags`
- `operatorNote`
- `operatorConclusion`

Allow editing `operatorNote` and `operatorConclusion` through `updateMockOrderFeedback`.

- [ ] **Step 5: Wire pages**

Modify:

- `apps/2b-frontend/src/app/bundles/page.tsx`
  - Fetch bundles and approved products.
  - Render `BundleTierEditor`.
- `apps/2b-frontend/src/app/orders/page.tsx`
  - Fetch mock orders.
  - Render `MockOrderFeedbackPanel`.
- `apps/2b-frontend/src/app/products/[id]/page.tsx`
  - Render `ProductAlternativeEditor`, `AssetUrlEditor`, and `PromptTemplatePanel` below `ProductEditor`.

- [ ] **Step 6: Run checks**

Run:

```bash
pnpm --filter @startup-setup-commerce/2b-frontend test
pnpm --filter @startup-setup-commerce/2b-frontend typecheck
```

Expected: PASS.

- [ ] **Step 7: Commit 2B v0.2 operations**

Run:

```bash
git add apps/2b-frontend/src
git commit -m "feat: add v0.2 curation operations"
```

---

## Task 7: Build 2C Product Detail, Tiered Bundles, and Expanded Purchase Intent

**Files:**
- Modify: `apps/2c-frontend/src/lib/api.ts`
- Modify: `apps/2c-frontend/src/components/ProductPicker.tsx`
- Modify: `apps/2c-frontend/src/components/PurchaseIntentForm.tsx`
- Modify: `apps/2c-frontend/src/components/SceneSandboxClient.tsx`
- Create: `apps/2c-frontend/src/components/BudgetBundleSection.tsx`
- Create: `apps/2c-frontend/src/components/ProductDetailClient.tsx`
- Create: `apps/2c-frontend/src/app/products/[slug]/page.tsx`
- Create tests under `apps/2c-frontend/src/components/__tests__/`

- [ ] **Step 1: Add product-detail API client**

In `apps/2c-frontend/src/lib/api.ts`, add:

```ts
import type { ProductDetailDto } from "@startup-setup-commerce/sandbox-contract";

export function getProduct(slug: string) {
  return fetchJson<ProductDetailDto>(`/public/products/${encodeURIComponent(slug)}`);
}
```

Update `createPurchaseIntent` to accept `budgetRange`, `useCase`, and `preferenceTags`.

- [ ] **Step 2: Update ProductPicker**

Update `ProductPicker` so each card includes:

- Existing add button.
- A product detail link: `/products/${product.slug}`.
- Public copy fields when present:
  - `frontendTitle`
  - `frontendSubtitle`
  - `sceneFitDescription`

Keep the missing-price behavior from v0.1.

- [ ] **Step 3: Implement BudgetBundleSection**

Create `BudgetBundleSection` with props:

```ts
interface BudgetBundleSectionProps {
  bundles: BundleDto[];
  onAddBundle: (bundle: BundleDto) => void;
}
```

It must group by `starter`, `balanced`, `pro`, show scene tags, purchase order, total price, and an add button.

- [ ] **Step 4: Extend PurchaseIntentForm**

Add optional fields:

- Budget range select:
  - `under-100`
  - `100-200`
  - `200-plus`
- Use case select:
  - `remote work`
  - `study`
  - `gaming`
  - `content creation`
- Preference checkboxes:
  - `small room`
  - `quiet typing`
  - `minimalist`
  - `RGB-free`
  - `video-call ready`
  - `low budget`

Submit them with the existing items. Keep the success message:

```text
No payment was taken.
```

- [ ] **Step 5: Implement ProductDetailClient and route**

`ProductDetailClient` should show:

- Product title and subtitle.
- Product image and assets.
- Scene fit description.
- Problem solved.
- Audience fit and misfit.
- Setup role.
- Detail description.
- Bundle membership.
- Alternative picks using `publicLabel`.
- Add to current setup.
- Purchase intent form.

Create `apps/2c-frontend/src/app/products/[slug]/page.tsx`:

```tsx
import { getProduct } from "@/lib/api";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug);

  return <ProductDetailClient product={product} />;
}
```

- [ ] **Step 6: Update SceneSandboxClient**

Replace inline bundle rendering with `BudgetBundleSection`.

Ensure scene, bundle, and hotspot rendering use public-safe DTO fields only.

- [ ] **Step 7: Write and run 2C tests**

Add tests:

- `BudgetBundleSection` renders Starter/Balanced/Pro and calls `onAddBundle`.
- `PurchaseIntentForm` submits budget, use case, and preference tags.
- `ProductDetailClient` renders alternatives and the no-payment purchase intent flow.

Run:

```bash
pnpm --filter @startup-setup-commerce/2c-frontend test
pnpm --filter @startup-setup-commerce/2c-frontend typecheck
```

Expected: PASS.

- [ ] **Step 8: Commit 2C v0.2 experience**

Run:

```bash
git add apps/2c-frontend/src
git commit -m "feat: add v0.2 public curation experience"
```

---

## Task 8: End-to-End Verification and Documentation

**Files:**
- Create: `docs/superpowers/reports/2026-06-27-business-sandbox-v0.2-verification.md`

- [ ] **Step 1: Run full automated checks**

Run:

```bash
pnpm test
pnpm typecheck
pnpm lint
NEXT_TELEMETRY_DISABLED=1 pnpm -r --if-present build
```

Expected: all commands PASS.

- [ ] **Step 2: Prepare local database**

Run from `services/backend-service`:

```bash
DATABASE_URL="file:./dev.db" pnpm exec prisma migrate deploy
DATABASE_URL="file:./dev.db" pnpm exec prisma db seed
```

Expected:

- Migrations apply successfully.
- Seed logs include `programmer-remote-desk`.

- [ ] **Step 3: Start runtime services**

Run in separate terminals:

```bash
cd services/backend-service
DATABASE_URL="file:./dev.db" BACKEND_PORT=4000 pnpm dev
```

```bash
cd apps/2c-frontend
NEXT_PUBLIC_API_BASE_URL="http://localhost:4000" pnpm dev
```

```bash
cd apps/2b-frontend
NEXT_PUBLIC_API_BASE_URL="http://localhost:4000" pnpm dev
```

Expected:

- Backend listens on `http://localhost:4000`.
- 2C listens on `http://localhost:3000`.
- 2B listens on `http://localhost:3001`.

- [ ] **Step 4: Verify direct APIs**

Run:

```bash
curl -fsS http://localhost:4000/public/scenes/programmer-remote-desk
curl -fsS http://localhost:4000/public/products/compact-mechanical-keyboard
curl -fsS http://localhost:4000/admin/products
curl -fsS http://localhost:4000/admin/bundles
curl -fsS http://localhost:4000/admin/prompt-templates
```

Expected:

- Public scene returns active approved products only.
- Public product does not include `procurementUrl`, `estimatedCostPence`, or `ukReferencePricePence`.
- Admin products include supplier and curation fields.
- Admin bundles include `tier`.
- Prompt templates include three templates.

- [ ] **Step 5: Verify 2B manual flow**

In browser:

1. Open `http://localhost:3001/products`.
2. Confirm candidate pool shows at least 10 products.
3. Open one candidate product detail.
4. Edit supplier confidence, UK reference platform, scene fit description, and internal conclusion.
5. Approve the product.
6. Publish to 2C.
7. Open `http://localhost:3001/bundles`.
8. Add the approved product to Starter or Balanced.
9. Open order feedback after submitting a 2C purchase intent and save operator conclusion.

Expected: changes persist after refresh.

- [ ] **Step 6: Verify 2C manual flow**

In browser:

1. Open `http://localhost:3000`.
2. Open `Programmer Remote Work Desk`.
3. Confirm Starter/Balanced/Pro bundles display.
4. Open `Compact Mechanical Keyboard` product detail.
5. Confirm alternatives and assets display.
6. Add product or bundle to current setup.
7. Submit purchase intent with budget range, use case, and preference tags.
8. Confirm success message says `No payment was taken.`

Expected: backend creates a mock order with the new feedback fields.

- [ ] **Step 7: Write verification report**

Create `docs/superpowers/reports/2026-06-27-business-sandbox-v0.2-verification.md` with:

```markdown
# Business Sandbox v0.2 Verification Report

Date: 2026-06-27

## Automated Checks

- `pnpm test`: PASS
- `pnpm typecheck`: PASS
- `pnpm lint`: PASS
- `NEXT_TELEMETRY_DISABLED=1 pnpm -r --if-present build`: PASS

## Runtime Services

- Backend dev server on `http://localhost:4000`: PASS
- 2C dev server on `http://localhost:3000`: PASS
- 2B dev server on `http://localhost:3001`: PASS

## API Verification

- Public scene filters to approved active products: PASS
- Public product detail hides supplier/cost/UK reference fields: PASS
- Admin product curation fields available: PASS
- Bundle tiers available: PASS
- Prompt templates available: PASS
- Purchase intent stores budget/use case/preference tags: PASS

## Browser Flow

- 2B candidate pool works: PASS
- 2B product detail edit and publish works: PASS
- 2B bundle tier editor works: PASS
- 2C scene page shows tiered bundles: PASS
- 2C product detail shows scene-fit copy and alternatives: PASS
- 2C purchase intent submits with optional feedback fields: PASS
- 2B order feedback stores operator conclusion: PASS

## Notes

v0.2 remains local-only. It does not include payment, logistics, supplier API integration, AI API calls, file uploads, RBAC, or production deployment.
```

- [ ] **Step 8: Commit verification report**

Run:

```bash
git add docs/superpowers/reports/2026-06-27-business-sandbox-v0.2-verification.md
git commit -m "docs: verify business sandbox v0.2"
```

---

## Plan Self-Review

### Spec coverage

- Product candidate pool and `curationStatus`: Task 1, Task 2, Task 4, Task 5.
- Existing `status` retained for frontstage availability: Task 1, Task 2, Task 4.
- Publish rule requiring approved + active for 2C: Task 3 and Task 4.
- Supplier as Product fields, not a supplier table: Task 2 and Task 5.
- UK reference fields kept private to 2B: Task 1, Task 3, Task 4.
- Starter/Balanced/Pro bundles: Task 1, Task 2, Task 6, Task 7.
- Product alternatives: Task 1, Task 2, Task 4, Task 6, Task 7.
- Lightweight asset URLs: Task 1, Task 2, Task 4, Task 6, Task 7.
- AI prompt templates without API calls: Task 1, Task 2, Task 4, Task 6.
- 2C product detail and scene-fit-first copy: Task 7.
- Purchase-intent budget/use-case/preference fields: Task 1, Task 3, Task 4, Task 7.
- 2B order feedback and operator conclusions: Task 3, Task 4, Task 6.
- Verification and report: Task 8.

### Placeholder scan

This plan avoids vague markers and unspecified future work. Each task names exact files, commands, expected outcomes, and concrete endpoint/component behavior.

### Type consistency

- Public product data uses `PublicProductDto`.
- Internal product data uses `AdminProductDto`.
- Public product detail uses `ProductDetailDto`.
- Bundle tiers use `BundleTier`.
- Lightweight assets use `SandboxAssetDto`.
- Prompt rendering uses `PromptTemplateDto` and `RenderedPromptDto`.
- Purchase-intent feedback fields use `budgetRange`, `useCase`, and `preferenceTags` consistently across contract, backend, and frontend.
