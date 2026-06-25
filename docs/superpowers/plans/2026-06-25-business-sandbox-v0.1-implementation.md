# Business Sandbox v0.1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first runnable “场景电商业务沙盘 v0.1”: a thin end-to-end prototype where the operator configures scenes/products/bundles, the 2C frontend submits purchase intent, and the 2B backend console reviews mock orders.

**Architecture:** Use the existing repo split: `apps/2c-frontend` for consumer-facing scene browsing, `apps/2b-frontend` for the operator console, and `services/backend-service` as the single source of truth. Keep v0.1 local-first with REST APIs, Prisma, and a local database; do not add Stripe, real logistics, cloud deployment, supplier automation, or AI automation.

**Tech Stack:** TypeScript, pnpm workspace, Next.js App Router for both frontends, NestJS for the backend API, Prisma with local SQLite for v0.1, Vitest/React Testing Library for frontend tests, Jest/Supertest for backend tests.

---

## Scope Check

The design spec includes 2C frontend, 2B frontend, and backend service, but they form one vertical business slice rather than three independent products. Keep this as one plan because every task contributes to the same runnable flow:

```text
2B configures data
→ backend persists and exposes it
→ 2C displays it
→ 2C submits purchase intent
→ backend saves MockOrder
→ 2B reviews and updates status
```

Do not implement production-only features from the older architecture documents: Stripe, AWS, Cognito/RBAC, workers, queues, logistics sync, ERP integration, supplier management, or AI workflows.

## Pre-Implementation Guardrails

- Preserve existing user changes. At the start of execution, run `git status --short`; do not overwrite unrelated changes in `README.md`, `docs/README.md`, or `docs/strategy/`.
- The repo currently contains planning docs and README files, not initialized apps. Execution will create app code, but this plan document itself does not initialize anything.
- Prefer local development only. Use SQLite for v0.1 to avoid requiring local PostgreSQL.
- Use integer pence values for GBP prices, e.g. `displayPricePence: 4999`, to avoid floating-point money bugs.
- The user-facing action is “submit purchase intent”; the persisted backend object is `MockOrder`.

## File Structure Map

### Root workspace

- Create: `package.json` — root workspace scripts.
- Create: `pnpm-workspace.yaml` — workspace package discovery.
- Create: `.env.example` — local environment template.

### Shared contract

- Create: `packages/sandbox-contract/package.json` — shared domain types package.
- Create: `packages/sandbox-contract/src/index.ts` — shared types, enums, and DTO interfaces used by backend and both frontends.

### Backend service

- Modify/Create: `services/backend-service/package.json` — NestJS backend scripts and dependencies.
- Create: `services/backend-service/tsconfig.json` — backend TypeScript config.
- Create: `services/backend-service/src/main.ts` — HTTP bootstrap.
- Create: `services/backend-service/src/app.module.ts` — module wiring.
- Create: `services/backend-service/src/prisma/prisma.service.ts` — Prisma lifecycle service.
- Create: `services/backend-service/src/sandbox/sandbox.module.ts` — sandbox module.
- Create: `services/backend-service/src/sandbox/sandbox.service.ts` — scene/product/bundle/mock order business logic.
- Create: `services/backend-service/src/sandbox/public.controller.ts` — public 2C API.
- Create: `services/backend-service/src/sandbox/admin.controller.ts` — admin 2B API.
- Create: `services/backend-service/prisma/schema.prisma` — local data model.
- Create: `services/backend-service/prisma/seed.ts` — seed data for one sample scene.
- Create: `services/backend-service/test/sandbox.e2e-spec.ts` — backend end-to-end API tests.

### 2C frontend

- Modify/Create: `apps/2c-frontend/package.json` — Next.js 2C scripts and dependencies.
- Create: `apps/2c-frontend/src/lib/api.ts` — backend API client.
- Create: `apps/2c-frontend/src/lib/money.ts` — pence-to-GBP formatting.
- Create: `apps/2c-frontend/src/app/page.tsx` — scene entry page.
- Create: `apps/2c-frontend/src/app/scenes/[slug]/page.tsx` — scene detail page.
- Create: `apps/2c-frontend/src/components/SceneHotspotMap.tsx` — interactive hotspot map.
- Create: `apps/2c-frontend/src/components/ProductPicker.tsx` — single product and bundle selection UI.
- Create: `apps/2c-frontend/src/components/PurchaseIntentForm.tsx` — purchase intent submission UI.
- Create: `apps/2c-frontend/src/components/__tests__/ProductPicker.test.tsx` — component behavior tests.

### 2B frontend

- Modify/Create: `apps/2b-frontend/package.json` — Next.js 2B scripts and dependencies.
- Create: `apps/2b-frontend/src/lib/api.ts` — admin API client.
- Create: `apps/2b-frontend/src/lib/money.ts` — pence-to-GBP formatting.
- Create: `apps/2b-frontend/src/app/page.tsx` — admin dashboard landing page.
- Create: `apps/2b-frontend/src/app/products/page.tsx` — product list/create page.
- Create: `apps/2b-frontend/src/app/scenes/page.tsx` — scene/hotspot overview page.
- Create: `apps/2b-frontend/src/app/bundles/page.tsx` — bundle overview page.
- Create: `apps/2b-frontend/src/app/orders/page.tsx` — mock order list/status update page.
- Create: `apps/2b-frontend/src/components/__tests__/OrderStatusForm.test.tsx` — status update UI test.

---

## Task 1: Bootstrap Workspace Without Touching Business Logic

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `.env.example`
- Modify/Create: `apps/2c-frontend/package.json`
- Modify/Create: `apps/2b-frontend/package.json`
- Modify/Create: `services/backend-service/package.json`

- [ ] **Step 1: Verify the working tree before writing**

Run:

```bash
git status --short
```

Expected: may show existing user edits such as `README.md`, `docs/README.md`, or `docs/strategy/`. Do not stage, reset, or overwrite them.

- [ ] **Step 2: Create the root pnpm workspace files**

Create `package.json`:

```json
{
  "name": "startup-setup-commerce",
  "private": true,
  "scripts": {
    "dev:backend": "pnpm --filter @startup-setup-commerce/backend-service dev",
    "dev:2c": "pnpm --filter @startup-setup-commerce/2c-frontend dev",
    "dev:2b": "pnpm --filter @startup-setup-commerce/2b-frontend dev",
    "test": "pnpm -r test",
    "typecheck": "pnpm -r typecheck",
    "lint": "pnpm -r lint"
  },
  "devDependencies": {
    "typescript": "^5.5.0"
  }
}
```

Create `pnpm-workspace.yaml`:

```yaml
packages:
  - "apps/*"
  - "services/*"
  - "packages/*"
```

Create `.env.example`:

```bash
DATABASE_URL="file:./dev.db"
BACKEND_PORT=4000
NEXT_PUBLIC_API_BASE_URL="http://localhost:4000"
```

- [ ] **Step 3: Create minimal package manifests for each app**

Create `apps/2c-frontend/package.json`:

```json
{
  "name": "@startup-setup-commerce/2c-frontend",
  "private": true,
  "scripts": {
    "dev": "next dev --port 3000",
    "build": "next build",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "@startup-setup-commerce/sandbox-contract": "workspace:*",
    "next": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "jsdom": "latest",
    "typescript": "^5.5.0",
    "vitest": "latest"
  }
}
```

Create `apps/2b-frontend/package.json`:

```json
{
  "name": "@startup-setup-commerce/2b-frontend",
  "private": true,
  "scripts": {
    "dev": "next dev --port 3001",
    "build": "next build",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "@startup-setup-commerce/sandbox-contract": "workspace:*",
    "next": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "jsdom": "latest",
    "typescript": "^5.5.0",
    "vitest": "latest"
  }
}
```

Create `services/backend-service/package.json`:

```json
{
  "name": "@startup-setup-commerce/backend-service",
  "private": true,
  "scripts": {
    "dev": "nest start --watch",
    "build": "nest build",
    "lint": "eslint \"src/**/*.ts\" \"test/**/*.ts\"",
    "typecheck": "tsc --noEmit",
    "test": "jest",
    "test:e2e": "jest --config ./test/jest-e2e.json",
    "prisma:generate": "prisma generate",
    "prisma:migrate": "prisma migrate dev",
    "prisma:seed": "tsx prisma/seed.ts"
  },
  "dependencies": {
    "@nestjs/common": "latest",
    "@nestjs/core": "latest",
    "@nestjs/platform-express": "latest",
    "@prisma/client": "latest",
    "@startup-setup-commerce/sandbox-contract": "workspace:*",
    "class-transformer": "latest",
    "class-validator": "latest",
    "reflect-metadata": "latest",
    "rxjs": "latest"
  },
  "devDependencies": {
    "@nestjs/cli": "latest",
    "@nestjs/testing": "latest",
    "@types/jest": "latest",
    "@types/node": "latest",
    "@types/supertest": "latest",
    "eslint": "latest",
    "jest": "latest",
    "prisma": "latest",
    "supertest": "latest",
    "ts-jest": "latest",
    "tsx": "latest",
    "typescript": "^5.5.0"
  },
  "prisma": {
    "seed": "tsx prisma/seed.ts"
  }
}
```

- [ ] **Step 4: Install dependencies**

Run:

```bash
pnpm install
```

Expected: `pnpm-lock.yaml` is created, workspace packages resolve, and the command exits 0.

- [ ] **Step 5: Commit bootstrap**

```bash
git add package.json pnpm-workspace.yaml .env.example pnpm-lock.yaml apps/2c-frontend/package.json apps/2b-frontend/package.json services/backend-service/package.json
git commit -m "chore: bootstrap sandbox workspace"
```

---

## Task 2: Add Shared Sandbox Contract

**Files:**
- Create: `packages/sandbox-contract/package.json`
- Create: `packages/sandbox-contract/tsconfig.json`
- Create: `packages/sandbox-contract/src/index.ts`

- [ ] **Step 1: Write the shared package manifest**

Create `packages/sandbox-contract/package.json`:

```json
{
  "name": "@startup-setup-commerce/sandbox-contract",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "main": "src/index.ts",
  "types": "src/index.ts",
  "scripts": {
    "typecheck": "tsc --noEmit",
    "lint": "tsc --noEmit",
    "test": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.5.0"
  }
}
```

Create `packages/sandbox-contract/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "skipLibCheck": true,
    "declaration": true,
    "noEmit": true
  },
  "include": ["src/**/*.ts"]
}
```

- [ ] **Step 2: Define the complete v0.1 contract**

Create `packages/sandbox-contract/src/index.ts`:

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

export interface ProductDto {
  id: string;
  slug: string;
  name: string;
  displayNameEn: string;
  imageUrl: string;
  shortDescription: string;
  recommendationReason: string;
  displayPricePence: number | null;
  estimatedCostPence: number | null;
  procurementPlatform: string | null;
  procurementSourceName: string | null;
  procurementUrl: string | null;
  ukReferencePricePence: number | null;
  status: ProductStatus;
  notes: string | null;
}

export interface HotspotDto {
  id: string;
  title: string;
  description: string;
  xPercent: number;
  yPercent: number;
  products: ProductDto[];
  sortOrder: number;
  enabled: boolean;
}

export interface BundleDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  products: Array<ProductDto & { quantity: number }>;
  sortOrder: number;
  enabled: boolean;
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
}

export interface PurchaseIntentItemInput {
  productId: string;
  quantity: number;
}

export interface CreatePurchaseIntentInput {
  contactName?: string;
  contactEmail?: string;
  userNote?: string;
  items: PurchaseIntentItemInput[];
}

export interface MockOrderItemSnapshot {
  productId: string;
  slug: string;
  displayNameEn: string;
  imageUrl: string;
  displayPricePence: number;
  quantity: number;
  procurementPlatform: string | null;
  procurementSourceName: string | null;
  procurementUrl: string | null;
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
  internalNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateMockOrderStatusInput {
  status: OrderStatus;
  internalNote?: string;
}
```

- [ ] **Step 3: Run contract typecheck**

Run:

```bash
pnpm --filter @startup-setup-commerce/sandbox-contract typecheck
```

Expected: exits 0.

- [ ] **Step 4: Commit shared contract**

```bash
git add packages/sandbox-contract
git commit -m "feat: add sandbox contract types"
```

---

## Task 3: Add Backend Data Model, Seed Data, and API Tests

**Files:**
- Create: `services/backend-service/tsconfig.json`
- Create: `services/backend-service/nest-cli.json`
- Create: `services/backend-service/prisma/schema.prisma`
- Create: `services/backend-service/prisma/seed.ts`
- Create: `services/backend-service/test/jest-e2e.json`
- Create: `services/backend-service/test/sandbox.e2e-spec.ts`

- [ ] **Step 1: Create backend TypeScript and Nest config**

Create `services/backend-service/tsconfig.json`:

```json
{
  "compilerOptions": {
    "module": "commonjs",
    "declaration": true,
    "removeComments": true,
    "emitDecoratorMetadata": true,
    "experimentalDecorators": true,
    "allowSyntheticDefaultImports": true,
    "target": "ES2022",
    "sourceMap": true,
    "outDir": "./dist",
    "baseUrl": "./",
    "incremental": true,
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts", "test/**/*.ts", "prisma/**/*.ts"]
}
```

Create `services/backend-service/nest-cli.json`:

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src"
}
```

- [ ] **Step 2: Create Prisma schema**

Create `services/backend-service/prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

enum SceneStatus {
  draft
  active
  inactive
}

enum ProductStatus {
  draft
  active
  inactive
  missing_price
  unavailable
}

enum MockOrderStatus {
  draft
  submitted
  reviewing
  sourcing
  confirmed
  cancelled
  completed
}

model Scene {
  id          String      @id @default(uuid())
  slug        String      @unique
  title       String
  description String
  imageUrl    String
  status      SceneStatus @default(draft)
  sortOrder   Int         @default(0)
  hotspots    Hotspot[]
  bundles     Bundle[]
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
}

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
  ukReferencePricePence Int?
  status                ProductStatus @default(draft)
  notes                 String?
  hotspotLinks          HotspotProduct[]
  bundleLinks           BundleProduct[]
  createdAt             DateTime      @default(now())
  updatedAt             DateTime      @updatedAt
}

model Hotspot {
  id          String           @id @default(uuid())
  sceneId     String
  scene       Scene            @relation(fields: [sceneId], references: [id], onDelete: Cascade)
  title       String
  description String
  xPercent    Float
  yPercent    Float
  sortOrder   Int              @default(0)
  enabled     Boolean          @default(true)
  products    HotspotProduct[]
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt
}

model HotspotProduct {
  hotspotId String
  productId String
  hotspot   Hotspot @relation(fields: [hotspotId], references: [id], onDelete: Cascade)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@id([hotspotId, productId])
}

model Bundle {
  id          String          @id @default(uuid())
  sceneId     String
  scene       Scene           @relation(fields: [sceneId], references: [id], onDelete: Cascade)
  slug        String          @unique
  title       String
  description String
  sortOrder   Int             @default(0)
  enabled     Boolean         @default(true)
  products    BundleProduct[]
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt
}

model BundleProduct {
  bundleId  String
  productId String
  quantity  Int     @default(1)
  bundle    Bundle  @relation(fields: [bundleId], references: [id], onDelete: Cascade)
  product   Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@id([bundleId, productId])
}

model MockOrder {
  id              String          @id @default(uuid())
  orderNumber     String          @unique
  status          MockOrderStatus @default(submitted)
  itemsSnapshot   Json
  totalPricePence Int
  contactName     String?
  contactEmail    String?
  userNote        String?
  internalNote    String?
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
}
```

- [ ] **Step 3: Write seed data**

Create `services/backend-service/prisma/seed.ts` with one programmer desk scene, active products, one missing-price product, hotspots, and a bundle:

```ts
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.mockOrder.deleteMany();
  await prisma.bundleProduct.deleteMany();
  await prisma.hotspotProduct.deleteMany();
  await prisma.bundle.deleteMany();
  await prisma.hotspot.deleteMany();
  await prisma.product.deleteMany();
  await prisma.scene.deleteMany();

  const keyboard = await prisma.product.create({
    data: {
      slug: "compact-mechanical-keyboard",
      name: "紧凑机械键盘",
      displayNameEn: "Compact Mechanical Keyboard",
      imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3",
      shortDescription: "Small-footprint keyboard for compact desks.",
      recommendationReason: "Creates the strongest perceived upgrade for a programmer desk.",
      displayPricePence: 4999,
      estimatedCostPence: 1800,
      procurementPlatform: "1688",
      procurementSourceName: "Example 1688 keyboard supplier",
      procurementUrl: "https://example.com/procurement/keyboard",
      ukReferencePricePence: 7999,
      status: "active",
      notes: "Seed item for business sandbox.",
    },
  });

  const laptopStand = await prisma.product.create({
    data: {
      slug: "aluminium-laptop-stand",
      name: "铝合金笔记本支架",
      displayNameEn: "Aluminium Laptop Stand",
      imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46",
      shortDescription: "Raises laptop screen height for long coding sessions.",
      recommendationReason: "Improves posture without changing the whole desk.",
      displayPricePence: 2499,
      estimatedCostPence: 900,
      procurementPlatform: "Joybuy",
      procurementSourceName: "Example Joybuy listing",
      procurementUrl: "https://example.com/procurement/stand",
      ukReferencePricePence: 3499,
      status: "active",
      notes: "Low-risk desk accessory.",
    },
  });

  const cableTray = await prisma.product.create({
    data: {
      slug: "under-desk-cable-tray",
      name: "桌下理线架",
      displayNameEn: "Under-Desk Cable Tray",
      imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
      shortDescription: "Keeps cables off the visible desk surface.",
      recommendationReason: "Makes the whole setup look calmer in photos and daily use.",
      displayPricePence: 1999,
      estimatedCostPence: 700,
      procurementPlatform: "1688",
      procurementSourceName: "Example cable management supplier",
      procurementUrl: "https://example.com/procurement/cable-tray",
      ukReferencePricePence: 2999,
      status: "active",
      notes: "Good supporting product for bundles.",
    },
  });

  const monitorLight = await prisma.product.create({
    data: {
      slug: "monitor-light-bar",
      name: "显示器挂灯",
      displayNameEn: "Monitor Light Bar",
      imageUrl: "https://images.unsplash.com/photo-1497366754035-f200968a6e72",
      shortDescription: "Adds focused desk lighting without taking desk space.",
      recommendationReason: "Useful for evening work, but price needs supplier confirmation.",
      displayPricePence: null,
      estimatedCostPence: null,
      procurementPlatform: null,
      procurementSourceName: null,
      procurementUrl: null,
      ukReferencePricePence: 3999,
      status: "missing_price",
      notes: "Demonstrates price pending behavior.",
    },
  });

  const scene = await prisma.scene.create({
    data: {
      slug: "programmer-remote-desk",
      title: "Programmer Remote Work Desk",
      description: "A compact desk setup for London renters and remote developers.",
      imageUrl: "https://images.unsplash.com/photo-1497366811353-6870744d04b2",
      status: "active",
      sortOrder: 1,
    },
  });

  const keyboardHotspot = await prisma.hotspot.create({
    data: {
      sceneId: scene.id,
      title: "Keyboard zone",
      description: "The tactile anchor of the setup.",
      xPercent: 48,
      yPercent: 72,
      sortOrder: 1,
      products: { create: [{ productId: keyboard.id }] },
    },
  });

  await prisma.hotspot.create({
    data: {
      sceneId: scene.id,
      title: "Laptop stand zone",
      description: "Improves eye-line and posture.",
      xPercent: 35,
      yPercent: 44,
      sortOrder: 2,
      products: { create: [{ productId: laptopStand.id }] },
    },
  });

  await prisma.hotspot.create({
    data: {
      sceneId: scene.id,
      title: "Cable management zone",
      description: "Turns a messy desk into a calmer setup.",
      xPercent: 61,
      yPercent: 84,
      sortOrder: 3,
      products: { create: [{ productId: cableTray.id }, { productId: monitorLight.id }] },
    },
  });

  await prisma.bundle.create({
    data: {
      sceneId: scene.id,
      slug: "clean-coding-desk-starter",
      title: "Clean Coding Desk Starter",
      description: "A light bundle that improves typing, posture, and cable visibility.",
      sortOrder: 1,
      products: {
        create: [
          { productId: keyboard.id, quantity: 1 },
          { productId: laptopStand.id, quantity: 1 },
          { productId: cableTray.id, quantity: 1 },
        ],
      },
    },
  });

  console.log(`Seeded scene ${scene.slug} with hotspot ${keyboardHotspot.title}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

- [ ] **Step 4: Write failing backend e2e tests**

Create `services/backend-service/test/jest-e2e.json`:

```json
{
  "moduleFileExtensions": ["js", "json", "ts"],
  "rootDir": "..",
  "testEnvironment": "node",
  "testRegex": ".e2e-spec.ts$",
  "transform": {
    "^.+\\.(t|j)s$": "ts-jest"
  }
}
```

Create `services/backend-service/test/sandbox.e2e-spec.ts`:

```ts
import { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import { AppModule } from "../src/app.module";

describe("Sandbox API", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns active public scenes", async () => {
    const response = await request(app.getHttpServer()).get("/public/scenes").expect(200);

    expect(response.body[0]).toMatchObject({
      slug: "programmer-remote-desk",
      status: "active",
    });
  });

  it("returns scene detail with hotspots and bundles", async () => {
    const response = await request(app.getHttpServer())
      .get("/public/scenes/programmer-remote-desk")
      .expect(200);

    expect(response.body.hotspots.length).toBeGreaterThanOrEqual(3);
    expect(response.body.bundles[0].products.length).toBeGreaterThanOrEqual(3);
  });

  it("saves purchase intent as a mock order snapshot", async () => {
    const sceneResponse = await request(app.getHttpServer())
      .get("/public/scenes/programmer-remote-desk")
      .expect(200);
    const productId = sceneResponse.body.hotspots[0].products[0].id;

    const orderResponse = await request(app.getHttpServer())
      .post("/public/purchase-intents")
      .send({
        contactName: "Prototype Operator",
        contactEmail: "operator@example.com",
        userNote: "Testing the sandbox flow",
        items: [{ productId, quantity: 1 }],
      })
      .expect(201);

    expect(orderResponse.body.status).toBe("submitted");
    expect(orderResponse.body.items[0]).toMatchObject({
      productId,
      quantity: 1,
    });
    expect(orderResponse.body.totalPricePence).toBeGreaterThan(0);
  });

  it("updates a mock order status from the admin API", async () => {
    const ordersResponse = await request(app.getHttpServer()).get("/admin/mock-orders").expect(200);
    const orderId = ordersResponse.body[0].id;

    const updateResponse = await request(app.getHttpServer())
      .patch(`/admin/mock-orders/${orderId}/status`)
      .send({
        status: "reviewing",
        internalNote: "Operator is checking procurement manually.",
      })
      .expect(200);

    expect(updateResponse.body).toMatchObject({
      id: orderId,
      status: "reviewing",
      internalNote: "Operator is checking procurement manually.",
    });
  });
});
```

- [ ] **Step 5: Run tests to verify they fail before implementation**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service test:e2e
```

Expected: FAIL because `src/app.module.ts` and controllers do not exist yet.

- [ ] **Step 6: Generate Prisma client and seed local database**

Run:

```bash
cp .env.example services/backend-service/.env
pnpm --filter @startup-setup-commerce/backend-service prisma:generate
pnpm --filter @startup-setup-commerce/backend-service prisma:migrate --name init_business_sandbox
pnpm --filter @startup-setup-commerce/backend-service prisma:seed
```

Expected: migration succeeds and seed logs `Seeded scene programmer-remote-desk`.

- [ ] **Step 7: Commit backend model and failing tests**

```bash
git add services/backend-service
git commit -m "test: define backend sandbox api behavior"
```

---

## Task 4: Implement Backend Sandbox API

**Files:**
- Create: `services/backend-service/src/main.ts`
- Create: `services/backend-service/src/app.module.ts`
- Create: `services/backend-service/src/prisma/prisma.service.ts`
- Create: `services/backend-service/src/sandbox/sandbox.module.ts`
- Create: `services/backend-service/src/sandbox/sandbox.service.ts`
- Create: `services/backend-service/src/sandbox/public.controller.ts`
- Create: `services/backend-service/src/sandbox/admin.controller.ts`

- [ ] **Step 1: Create backend bootstrap**

Create `services/backend-service/src/main.ts`:

```ts
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  const port = Number(process.env.BACKEND_PORT ?? 4000);
  await app.listen(port);
}

void bootstrap();
```

Create `services/backend-service/src/app.module.ts`:

```ts
import { Module } from "@nestjs/common";
import { SandboxModule } from "./sandbox/sandbox.module";

@Module({
  imports: [SandboxModule],
})
export class AppModule {}
```

- [ ] **Step 2: Add Prisma service**

Create `services/backend-service/src/prisma/prisma.service.ts`:

```ts
import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

- [ ] **Step 3: Add sandbox module**

Create `services/backend-service/src/sandbox/sandbox.module.ts`:

```ts
import { Module } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AdminSandboxController } from "./admin.controller";
import { PublicSandboxController } from "./public.controller";
import { SandboxService } from "./sandbox.service";

@Module({
  controllers: [PublicSandboxController, AdminSandboxController],
  providers: [PrismaService, SandboxService],
})
export class SandboxModule {}
```

- [ ] **Step 4: Implement sandbox service**

Create `services/backend-service/src/sandbox/sandbox.service.ts`:

```ts
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import {
  CreatePurchaseIntentInput,
  MockOrderDto,
  MockOrderItemSnapshot,
  OrderStatus,
  SceneDetailDto,
  SceneSummaryDto,
  UpdateMockOrderStatusInput,
} from "@startup-setup-commerce/sandbox-contract";
import { PrismaService } from "../prisma/prisma.service";

const ORDER_STATUSES: OrderStatus[] = [
  "draft",
  "submitted",
  "reviewing",
  "sourcing",
  "confirmed",
  "cancelled",
  "completed",
];

@Injectable()
export class SandboxService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublicScenes(): Promise<SceneSummaryDto[]> {
    const scenes = await this.prisma.scene.findMany({
      where: { status: "active" },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });

    return scenes.map((scene) => ({
      id: scene.id,
      slug: scene.slug,
      title: scene.title,
      description: scene.description,
      imageUrl: scene.imageUrl,
      status: scene.status,
      sortOrder: scene.sortOrder,
    }));
  }

  async getPublicScene(slug: string): Promise<SceneDetailDto> {
    const scene = await this.prisma.scene.findUnique({
      where: { slug },
      include: {
        hotspots: {
          orderBy: { sortOrder: "asc" },
          include: { products: { include: { product: true } } },
        },
        bundles: {
          orderBy: { sortOrder: "asc" },
          include: { products: { include: { product: true } } },
        },
      },
    });

    if (!scene || scene.status !== "active") {
      throw new NotFoundException(`Active scene not found: ${slug}`);
    }

    return {
      id: scene.id,
      slug: scene.slug,
      title: scene.title,
      description: scene.description,
      imageUrl: scene.imageUrl,
      status: scene.status,
      sortOrder: scene.sortOrder,
      hotspots: scene.hotspots
        .filter((hotspot) => hotspot.enabled)
        .map((hotspot) => ({
          id: hotspot.id,
          title: hotspot.title,
          description: hotspot.description,
          xPercent: hotspot.xPercent,
          yPercent: hotspot.yPercent,
          sortOrder: hotspot.sortOrder,
          enabled: hotspot.enabled,
          products: hotspot.products.map((link) => this.toProductDto(link.product)),
        })),
      bundles: scene.bundles
        .filter((bundle) => bundle.enabled)
        .map((bundle) => ({
          id: bundle.id,
          slug: bundle.slug,
          title: bundle.title,
          description: bundle.description,
          sortOrder: bundle.sortOrder,
          enabled: bundle.enabled,
          products: bundle.products.map((link) => ({
            ...this.toProductDto(link.product),
            quantity: link.quantity,
          })),
        })),
    };
  }

  async createPurchaseIntent(input: CreatePurchaseIntentInput): Promise<MockOrderDto> {
    if (!input.items.length) {
      throw new BadRequestException("Purchase intent must contain at least one item.");
    }

    const productIds = input.items.map((item) => item.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const snapshots: MockOrderItemSnapshot[] = input.items.map((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) {
        throw new BadRequestException(`Product not found: ${item.productId}`);
      }
      if (product.status !== "active") {
        throw new BadRequestException(`Product is not active: ${product.slug}`);
      }
      if (product.displayPricePence === null) {
        throw new BadRequestException(`Product price is pending: ${product.slug}`);
      }
      if (item.quantity < 1) {
        throw new BadRequestException(`Quantity must be at least 1 for ${product.slug}`);
      }

      return {
        productId: product.id,
        slug: product.slug,
        displayNameEn: product.displayNameEn,
        imageUrl: product.imageUrl,
        displayPricePence: product.displayPricePence,
        quantity: item.quantity,
        procurementPlatform: product.procurementPlatform,
        procurementSourceName: product.procurementSourceName,
        procurementUrl: product.procurementUrl,
      };
    });

    const totalPricePence = snapshots.reduce(
      (total, item) => total + item.displayPricePence * item.quantity,
      0,
    );

    const order = await this.prisma.mockOrder.create({
      data: {
        orderNumber: `MO-${Date.now()}`,
        status: "submitted",
        itemsSnapshot: snapshots,
        totalPricePence,
        contactName: input.contactName ?? null,
        contactEmail: input.contactEmail ?? null,
        userNote: input.userNote ?? null,
      },
    });

    return this.toMockOrderDto(order);
  }

  async listMockOrders(): Promise<MockOrderDto[]> {
    const orders = await this.prisma.mockOrder.findMany({
      orderBy: { createdAt: "desc" },
    });
    return orders.map((order) => this.toMockOrderDto(order));
  }

  async updateMockOrderStatus(
    orderId: string,
    input: UpdateMockOrderStatusInput,
  ): Promise<MockOrderDto> {
    if (!ORDER_STATUSES.includes(input.status)) {
      throw new BadRequestException(`Unsupported order status: ${input.status}`);
    }

    const order = await this.prisma.mockOrder.update({
      where: { id: orderId },
      data: {
        status: input.status,
        internalNote: input.internalNote ?? null,
      },
    });

    return this.toMockOrderDto(order);
  }

  private toProductDto(product: {
    id: string;
    slug: string;
    name: string;
    displayNameEn: string;
    imageUrl: string;
    shortDescription: string;
    recommendationReason: string;
    displayPricePence: number | null;
    estimatedCostPence: number | null;
    procurementPlatform: string | null;
    procurementSourceName: string | null;
    procurementUrl: string | null;
    ukReferencePricePence: number | null;
    status: "draft" | "active" | "inactive" | "missing_price" | "unavailable";
    notes: string | null;
  }) {
    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      displayNameEn: product.displayNameEn,
      imageUrl: product.imageUrl,
      shortDescription: product.shortDescription,
      recommendationReason: product.recommendationReason,
      displayPricePence: product.displayPricePence,
      estimatedCostPence: product.estimatedCostPence,
      procurementPlatform: product.procurementPlatform,
      procurementSourceName: product.procurementSourceName,
      procurementUrl: product.procurementUrl,
      ukReferencePricePence: product.ukReferencePricePence,
      status: product.status,
      notes: product.notes,
    };
  }

  private toMockOrderDto(order: {
    id: string;
    orderNumber: string;
    status: OrderStatus;
    itemsSnapshot: unknown;
    totalPricePence: number;
    contactName: string | null;
    contactEmail: string | null;
    userNote: string | null;
    internalNote: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): MockOrderDto {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      items: order.itemsSnapshot as MockOrderItemSnapshot[],
      totalPricePence: order.totalPricePence,
      contactName: order.contactName,
      contactEmail: order.contactEmail,
      userNote: order.userNote,
      internalNote: order.internalNote,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
    };
  }
}
```

- [ ] **Step 5: Implement public controller**

Create `services/backend-service/src/sandbox/public.controller.ts`:

```ts
import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { CreatePurchaseIntentInput } from "@startup-setup-commerce/sandbox-contract";
import { SandboxService } from "./sandbox.service";

@Controller("public")
export class PublicSandboxController {
  constructor(private readonly sandboxService: SandboxService) {}

  @Get("scenes")
  listScenes() {
    return this.sandboxService.listPublicScenes();
  }

  @Get("scenes/:slug")
  getScene(@Param("slug") slug: string) {
    return this.sandboxService.getPublicScene(slug);
  }

  @Post("purchase-intents")
  createPurchaseIntent(@Body() body: CreatePurchaseIntentInput) {
    return this.sandboxService.createPurchaseIntent(body);
  }
}
```

- [ ] **Step 6: Implement admin controller**

Create `services/backend-service/src/sandbox/admin.controller.ts`:

```ts
import { Body, Controller, Get, Param, Patch } from "@nestjs/common";
import { UpdateMockOrderStatusInput } from "@startup-setup-commerce/sandbox-contract";
import { SandboxService } from "./sandbox.service";

@Controller("admin")
export class AdminSandboxController {
  constructor(private readonly sandboxService: SandboxService) {}

  @Get("mock-orders")
  listMockOrders() {
    return this.sandboxService.listMockOrders();
  }

  @Patch("mock-orders/:id/status")
  updateMockOrderStatus(@Param("id") id: string, @Body() body: UpdateMockOrderStatusInput) {
    return this.sandboxService.updateMockOrderStatus(id, body);
  }
}
```

- [ ] **Step 7: Run backend e2e tests**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service test:e2e
```

Expected: PASS for all tests in `sandbox.e2e-spec.ts`.

- [ ] **Step 8: Run backend typecheck**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service typecheck
```

Expected: exits 0.

- [ ] **Step 9: Commit backend implementation**

```bash
git add services/backend-service
git commit -m "feat: implement sandbox backend api"
```

---

## Task 5: Implement 2C Scene Browsing and Purchase Intent Flow

**Files:**
- Create: `apps/2c-frontend/tsconfig.json`
- Create: `apps/2c-frontend/next.config.ts`
- Create: `apps/2c-frontend/src/lib/api.ts`
- Create: `apps/2c-frontend/src/lib/money.ts`
- Create: `apps/2c-frontend/src/app/page.tsx`
- Create: `apps/2c-frontend/src/app/scenes/[slug]/page.tsx`
- Create: `apps/2c-frontend/src/components/SceneHotspotMap.tsx`
- Create: `apps/2c-frontend/src/components/ProductPicker.tsx`
- Create: `apps/2c-frontend/src/components/PurchaseIntentForm.tsx`
- Create: `apps/2c-frontend/src/components/__tests__/ProductPicker.test.tsx`

- [ ] **Step 1: Create frontend config files**

Create `apps/2c-frontend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["node_modules"]
}
```

Create `apps/2c-frontend/next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
};

export default nextConfig;
```

- [ ] **Step 2: Write ProductPicker test before the component**

Create `apps/2c-frontend/src/components/__tests__/ProductPicker.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProductPicker } from "../ProductPicker";

const activeProduct = {
  id: "product-1",
  slug: "keyboard",
  name: "键盘",
  displayNameEn: "Keyboard",
  imageUrl: "https://images.unsplash.com/photo-1",
  shortDescription: "A compact keyboard.",
  recommendationReason: "Strong desk upgrade.",
  displayPricePence: 4999,
  estimatedCostPence: 1800,
  procurementPlatform: "1688",
  procurementSourceName: "Supplier",
  procurementUrl: "https://example.com",
  ukReferencePricePence: 7999,
  status: "active" as const,
  notes: null,
};

const missingPriceProduct = {
  ...activeProduct,
  id: "product-2",
  slug: "light-bar",
  displayNameEn: "Light Bar",
  displayPricePence: null,
  status: "missing_price" as const,
};

describe("ProductPicker", () => {
  it("lets users add active priced products", async () => {
    const onAdd = vi.fn();
    render(<ProductPicker products={[activeProduct]} onAddProduct={onAdd} />);

    await userEvent.click(screen.getByRole("button", { name: /add keyboard/i }));

    expect(onAdd).toHaveBeenCalledWith(activeProduct);
  });

  it("disables missing price products", () => {
    const onAdd = vi.fn();
    render(<ProductPicker products={[missingPriceProduct]} onAddProduct={onAdd} />);

    expect(screen.getByText("Price pending")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /price pending/i })).toBeDisabled();
  });
});
```

- [ ] **Step 3: Run 2C tests to verify failure**

Run:

```bash
pnpm --filter @startup-setup-commerce/2c-frontend test
```

Expected: FAIL because `ProductPicker` does not exist yet.

- [ ] **Step 4: Add API and money helpers**

Create `apps/2c-frontend/src/lib/api.ts`:

```ts
import {
  CreatePurchaseIntentInput,
  MockOrderDto,
  SceneDetailDto,
  SceneSummaryDto,
} from "@startup-setup-commerce/sandbox-contract";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export function listScenes() {
  return fetchJson<SceneSummaryDto[]>("/public/scenes");
}

export function getScene(slug: string) {
  return fetchJson<SceneDetailDto>(`/public/scenes/${slug}`);
}

export function submitPurchaseIntent(input: CreatePurchaseIntentInput) {
  return fetchJson<MockOrderDto>("/public/purchase-intents", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
```

Create `apps/2c-frontend/src/lib/money.ts`:

```ts
export function formatGbp(pence: number | null): string {
  if (pence === null) return "Price pending";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(pence / 100);
}
```

- [ ] **Step 5: Implement ProductPicker**

Create `apps/2c-frontend/src/components/ProductPicker.tsx`:

```tsx
"use client";

import { ProductDto } from "@startup-setup-commerce/sandbox-contract";
import { formatGbp } from "@/lib/money";

interface ProductPickerProps {
  products: ProductDto[];
  onAddProduct: (product: ProductDto) => void;
}

export function ProductPicker({ products, onAddProduct }: ProductPickerProps) {
  return (
    <div className="grid gap-4">
      {products.map((product) => {
        const canAdd = product.status === "active" && product.displayPricePence !== null;
        return (
          <article key={product.id} className="rounded-xl border p-4">
            <h3 className="text-lg font-semibold">{product.displayNameEn}</h3>
            <p className="text-sm text-slate-600">{product.shortDescription}</p>
            <p className="mt-2 text-sm">{product.recommendationReason}</p>
            <p className="mt-3 font-medium">{formatGbp(product.displayPricePence)}</p>
            <button
              type="button"
              disabled={!canAdd}
              onClick={() => onAddProduct(product)}
              aria-label={canAdd ? `Add ${product.displayNameEn}` : `Price pending ${product.displayNameEn}`}
              className="mt-3 rounded bg-slate-900 px-3 py-2 text-white disabled:bg-slate-300"
            >
              {canAdd ? "Add item" : "Price pending"}
            </button>
          </article>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 6: Implement scene map and purchase intent form**

Create `apps/2c-frontend/src/components/SceneHotspotMap.tsx`:

```tsx
"use client";

import { HotspotDto } from "@startup-setup-commerce/sandbox-contract";

interface SceneHotspotMapProps {
  imageUrl: string;
  hotspots: HotspotDto[];
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
}

export function SceneHotspotMap({
  imageUrl,
  hotspots,
  selectedHotspotId,
  onSelectHotspot,
}: SceneHotspotMapProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border bg-slate-100">
      <img src={imageUrl} alt="" className="h-auto w-full" />
      {hotspots.map((hotspot) => (
        <button
          key={hotspot.id}
          type="button"
          onClick={() => onSelectHotspot(hotspot.id)}
          className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-amber-500 shadow"
          style={{ left: `${hotspot.xPercent}%`, top: `${hotspot.yPercent}%` }}
          aria-pressed={selectedHotspotId === hotspot.id}
          aria-label={`Select ${hotspot.title}`}
        />
      ))}
    </div>
  );
}
```

Create `apps/2c-frontend/src/components/PurchaseIntentForm.tsx`:

```tsx
"use client";

import { FormEvent, useState } from "react";
import { ProductDto } from "@startup-setup-commerce/sandbox-contract";
import { submitPurchaseIntent } from "@/lib/api";

interface CartLine {
  product: ProductDto;
  quantity: number;
}

interface PurchaseIntentFormProps {
  items: CartLine[];
  onSubmitted: (orderNumber: string) => void;
}

export function PurchaseIntentForm({ items, onSubmitted }: PurchaseIntentFormProps) {
  const [contactEmail, setContactEmail] = useState("");
  const [userNote, setUserNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const order = await submitPurchaseIntent({
        contactEmail: contactEmail || undefined,
        userNote: userNote || undefined,
        items: items.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
      });
      onSubmitted(order.orderNumber);
    } catch {
      setError("Purchase intent could not be saved. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-xl border p-4">
      <label className="grid gap-1">
        <span>Email for follow-up, optional</span>
        <input
          value={contactEmail}
          onChange={(event) => setContactEmail(event.target.value)}
          className="rounded border px-3 py-2"
          type="email"
        />
      </label>
      <label className="grid gap-1">
        <span>Note, optional</span>
        <textarea
          value={userNote}
          onChange={(event) => setUserNote(event.target.value)}
          className="rounded border px-3 py-2"
        />
      </label>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button
        type="submit"
        disabled={!items.length || submitting}
        className="rounded bg-emerald-700 px-4 py-2 text-white disabled:bg-slate-300"
      >
        {submitting ? "Saving..." : "Submit purchase intent"}
      </button>
    </form>
  );
}
```

- [ ] **Step 7: Implement pages**

Create `apps/2c-frontend/src/app/page.tsx`:

```tsx
import Link from "next/link";
import { listScenes } from "@/lib/api";

export default async function HomePage() {
  const scenes = await listScenes();

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-3xl font-bold">Setup Commerce Sandbox</h1>
      <p className="mt-2 text-slate-600">Browse a scene and submit purchase intent without payment.</p>
      <div className="mt-8 grid gap-4">
        {scenes.map((scene) => (
          <Link key={scene.id} href={`/scenes/${scene.slug}`} className="rounded-xl border p-5">
            <h2 className="text-xl font-semibold">{scene.title}</h2>
            <p className="text-slate-600">{scene.description}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
```

Create `apps/2c-frontend/src/app/scenes/[slug]/page.tsx`:

```tsx
import { getScene } from "@/lib/api";

export default async function ScenePage({ params }: { params: { slug: string } }) {
  const scene = await getScene(params.slug);

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold">{scene.title}</h1>
      <p className="mt-2 text-slate-600">{scene.description}</p>
      <p className="mt-6 rounded border border-amber-200 bg-amber-50 p-4 text-sm">
        Client-side interaction is implemented in the next step by wiring SceneHotspotMap,
        ProductPicker, bundles, cart state, and PurchaseIntentForm into this page.
      </p>
    </main>
  );
}
```

- [ ] **Step 8: Replace the placeholder scene page with client interaction**

Create `apps/2c-frontend/src/components/SceneSandboxClient.tsx`:

```tsx
"use client";

import { useMemo, useState } from "react";
import { ProductDto, SceneDetailDto } from "@startup-setup-commerce/sandbox-contract";
import { formatGbp } from "@/lib/money";
import { ProductPicker } from "./ProductPicker";
import { PurchaseIntentForm } from "./PurchaseIntentForm";
import { SceneHotspotMap } from "./SceneHotspotMap";

interface CartLine {
  product: ProductDto;
  quantity: number;
}

export function SceneSandboxClient({ scene }: { scene: SceneDetailDto }) {
  const [selectedHotspotId, setSelectedHotspotId] = useState(scene.hotspots[0]?.id ?? null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [submittedOrderNumber, setSubmittedOrderNumber] = useState<string | null>(null);
  const selectedHotspot = scene.hotspots.find((hotspot) => hotspot.id === selectedHotspotId);

  const total = useMemo(
    () => cart.reduce((sum, line) => sum + (line.product.displayPricePence ?? 0) * line.quantity, 0),
    [cart],
  );

  function addProduct(product: ProductDto, quantity = 1) {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        return current.map((line) =>
          line.product.id === product.id ? { ...line, quantity: line.quantity + quantity } : line,
        );
      }
      return [...current, { product, quantity }];
    });
  }

  function addBundle(bundleId: string) {
    const bundle = scene.bundles.find((candidate) => candidate.id === bundleId);
    if (!bundle) return;
    bundle.products.forEach((product) => {
      if (product.status === "active" && product.displayPricePence !== null) {
        addProduct(product, product.quantity);
      }
    });
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="grid gap-6">
        <SceneHotspotMap
          imageUrl={scene.imageUrl}
          hotspots={scene.hotspots}
          selectedHotspotId={selectedHotspotId}
          onSelectHotspot={setSelectedHotspotId}
        />
        {selectedHotspot ? (
          <section>
            <h2 className="text-xl font-semibold">{selectedHotspot.title}</h2>
            <p className="text-slate-600">{selectedHotspot.description}</p>
            <ProductPicker products={selectedHotspot.products} onAddProduct={addProduct} />
          </section>
        ) : null}
      </div>
      <aside className="grid gap-6">
        <section className="rounded-xl border p-4">
          <h2 className="text-xl font-semibold">Recommended setup bundles</h2>
          {scene.bundles.map((bundle) => (
            <article key={bundle.id} className="mt-4 rounded border p-3">
              <h3 className="font-medium">{bundle.title}</h3>
              <p className="text-sm text-slate-600">{bundle.description}</p>
              <button
                type="button"
                onClick={() => addBundle(bundle.id)}
                className="mt-3 rounded bg-slate-900 px-3 py-2 text-white"
              >
                Add bundle
              </button>
            </article>
          ))}
        </section>
        <section className="rounded-xl border p-4">
          <h2 className="text-xl font-semibold">Current setup</h2>
          {cart.length ? (
            <ul className="mt-3 grid gap-2">
              {cart.map((line) => (
                <li key={line.product.id} className="flex justify-between gap-4">
                  <span>{line.product.displayNameEn} × {line.quantity}</span>
                  <span>{formatGbp((line.product.displayPricePence ?? 0) * line.quantity)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-slate-600">Add products from hotspots or bundles.</p>
          )}
          <p className="mt-4 font-semibold">Total: {formatGbp(total)}</p>
        </section>
        <PurchaseIntentForm items={cart} onSubmitted={setSubmittedOrderNumber} />
        {submittedOrderNumber ? (
          <p className="rounded border border-emerald-200 bg-emerald-50 p-4">
            Purchase intent saved as {submittedOrderNumber}. No payment was taken.
          </p>
        ) : null}
      </aside>
    </div>
  );
}
```

Modify `apps/2c-frontend/src/app/scenes/[slug]/page.tsx`:

```tsx
import { SceneSandboxClient } from "@/components/SceneSandboxClient";
import { getScene } from "@/lib/api";

export default async function ScenePage({ params }: { params: { slug: string } }) {
  const scene = await getScene(params.slug);

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-3xl font-bold">{scene.title}</h1>
      <p className="mt-2 text-slate-600">{scene.description}</p>
      <SceneSandboxClient scene={scene} />
    </main>
  );
}
```

- [ ] **Step 9: Run 2C tests and typecheck**

Run:

```bash
pnpm --filter @startup-setup-commerce/2c-frontend test
pnpm --filter @startup-setup-commerce/2c-frontend typecheck
```

Expected: both commands exit 0.

- [ ] **Step 10: Commit 2C flow**

```bash
git add apps/2c-frontend
git commit -m "feat: add 2c scene sandbox flow"
```

---

## Task 6: Implement 2B Operator Console

**Files:**
- Create: `apps/2b-frontend/tsconfig.json`
- Create: `apps/2b-frontend/next.config.ts`
- Create: `apps/2b-frontend/src/lib/api.ts`
- Create: `apps/2b-frontend/src/lib/money.ts`
- Create: `apps/2b-frontend/src/app/page.tsx`
- Create: `apps/2b-frontend/src/app/products/page.tsx`
- Create: `apps/2b-frontend/src/app/scenes/page.tsx`
- Create: `apps/2b-frontend/src/app/bundles/page.tsx`
- Create: `apps/2b-frontend/src/app/orders/page.tsx`
- Create: `apps/2b-frontend/src/components/MockOrderList.tsx`
- Create: `apps/2b-frontend/src/components/OrderStatusForm.tsx`
- Create: `apps/2b-frontend/src/components/__tests__/OrderStatusForm.test.tsx`

- [ ] **Step 1: Create frontend config files**

Create `apps/2b-frontend/tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["node_modules"]
}
```

Create `apps/2b-frontend/next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

- [ ] **Step 2: Write status form test before implementation**

Create `apps/2b-frontend/src/components/__tests__/OrderStatusForm.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { OrderStatusForm } from "../OrderStatusForm";

describe("OrderStatusForm", () => {
  it("submits selected status and internal note", async () => {
    const onSubmit = vi.fn();
    render(<OrderStatusForm initialStatus="submitted" onSubmit={onSubmit} />);

    await userEvent.selectOptions(screen.getByLabelText(/status/i), "reviewing");
    await userEvent.type(screen.getByLabelText(/internal note/i), "Checking procurement manually.");
    await userEvent.click(screen.getByRole("button", { name: /update status/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      status: "reviewing",
      internalNote: "Checking procurement manually.",
    });
  });
});
```

- [ ] **Step 3: Run 2B tests to verify failure**

Run:

```bash
pnpm --filter @startup-setup-commerce/2b-frontend test
```

Expected: FAIL because `OrderStatusForm` does not exist yet.

- [ ] **Step 4: Add API and money helpers**

Create `apps/2b-frontend/src/lib/api.ts`:

```ts
import {
  MockOrderDto,
  SceneSummaryDto,
  UpdateMockOrderStatusInput,
} from "@startup-setup-commerce/sandbox-contract";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export function listAdminScenes() {
  return fetchJson<SceneSummaryDto[]>("/public/scenes");
}

export function listMockOrders() {
  return fetchJson<MockOrderDto[]>("/admin/mock-orders");
}

export function updateMockOrderStatus(orderId: string, input: UpdateMockOrderStatusInput) {
  return fetchJson<MockOrderDto>(`/admin/mock-orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}
```

Create `apps/2b-frontend/src/lib/money.ts`:

```ts
export function formatGbp(pence: number | null): string {
  if (pence === null) return "Price pending";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(pence / 100);
}
```

- [ ] **Step 5: Implement OrderStatusForm**

Create `apps/2b-frontend/src/components/OrderStatusForm.tsx`:

```tsx
"use client";

import { FormEvent, useState } from "react";
import { ORDER_STATUSES, OrderStatus } from "@startup-setup-commerce/sandbox-contract";

interface OrderStatusFormProps {
  initialStatus: OrderStatus;
  onSubmit: (input: { status: OrderStatus; internalNote?: string }) => void | Promise<void>;
}

export function OrderStatusForm({ initialStatus, onSubmit }: OrderStatusFormProps) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [internalNote, setInternalNote] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      status,
      internalNote: internalNote || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded border p-3">
      <label className="grid gap-1">
        <span>Status</span>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as OrderStatus)}
          className="rounded border px-3 py-2"
        >
          {ORDER_STATUSES.map((candidate) => (
            <option key={candidate} value={candidate}>
              {candidate}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        <span>Internal note</span>
        <textarea
          value={internalNote}
          onChange={(event) => setInternalNote(event.target.value)}
          className="rounded border px-3 py-2"
        />
      </label>
      <button type="submit" className="rounded bg-slate-900 px-3 py-2 text-white">
        Update status
      </button>
    </form>
  );
}
```

- [ ] **Step 6: Implement admin pages**

Create `apps/2b-frontend/src/app/page.tsx`:

```tsx
import Link from "next/link";

const links = [
  { href: "/products", label: "Products" },
  { href: "/scenes", label: "Scenes" },
  { href: "/bundles", label: "Bundles" },
  { href: "/orders", label: "Mock Orders" },
];

export default function AdminHomePage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-3xl font-bold">Business Sandbox Console</h1>
      <p className="mt-2 text-slate-600">Configure and inspect the v0.1 business sandbox.</p>
      <nav className="mt-8 grid gap-4">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="rounded-xl border p-5">
            {link.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
```

Create `apps/2b-frontend/src/app/products/page.tsx`:

```tsx
import { listAdminScenes } from "@/lib/api";
import { formatGbp } from "@/lib/money";

export default async function ProductsPage() {
  const scenes = await listAdminScenes();
  const products = scenes.flatMap((scene) =>
    "hotspots" in scene ? [] : [],
  );

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">Products</h1>
      <p className="mt-2 text-slate-600">
        v0.1 starts with seeded products. Product create/edit forms are added after the read-only sandbox
        flow is stable.
      </p>
      <p className="mt-4 text-sm text-slate-500">Product count from public summaries: {products.length}</p>
      <p className="mt-2 text-sm text-slate-500">Money helper example: {formatGbp(4999)}</p>
    </main>
  );
}
```

Create `apps/2b-frontend/src/app/scenes/page.tsx`:

```tsx
import { listAdminScenes } from "@/lib/api";

export default async function ScenesPage() {
  const scenes = await listAdminScenes();

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">Scenes</h1>
      <div className="mt-6 grid gap-4">
        {scenes.map((scene) => (
          <article key={scene.id} className="rounded-xl border p-4">
            <h2 className="font-semibold">{scene.title}</h2>
            <p className="text-slate-600">{scene.description}</p>
            <p className="text-sm text-slate-500">Status: {scene.status}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
```

Create `apps/2b-frontend/src/app/bundles/page.tsx`:

```tsx
export default function BundlesPage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">Bundles</h1>
      <p className="mt-2 text-slate-600">
        Bundles are displayed on the 2C scene page as psychological anchors. Task 8 adds a minimal
        create form for the first writable bundle workflow.
      </p>
    </main>
  );
}
```

Create `apps/2b-frontend/src/components/MockOrderList.tsx`:

```tsx
"use client";

import { useState } from "react";
import { MockOrderDto, UpdateMockOrderStatusInput } from "@startup-setup-commerce/sandbox-contract";
import { updateMockOrderStatus } from "@/lib/api";
import { formatGbp } from "@/lib/money";
import { OrderStatusForm } from "./OrderStatusForm";

export function MockOrderList({ initialOrders }: { initialOrders: MockOrderDto[] }) {
  const [orders, setOrders] = useState(initialOrders);

  async function handleStatusSubmit(orderId: string, input: UpdateMockOrderStatusInput) {
    const updated = await updateMockOrderStatus(orderId, input);
    setOrders((current) => current.map((order) => (order.id === updated.id ? updated : order)));
  }

  return (
    <div className="mt-6 grid gap-4">
      {orders.map((order) => (
        <article key={order.id} className="rounded-xl border p-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold">{order.orderNumber}</h2>
            <span className="rounded bg-slate-100 px-2 py-1 text-sm">{order.status}</span>
          </div>
          <p className="mt-2">Total: {formatGbp(order.totalPricePence)}</p>
          <ul className="mt-3 grid gap-1 text-sm text-slate-600">
            {order.items.map((item) => (
              <li key={item.productId}>
                {item.displayNameEn} × {item.quantity}
              </li>
            ))}
          </ul>
          {order.internalNote ? <p className="mt-3 text-sm">Note: {order.internalNote}</p> : null}
          <div className="mt-4">
            <OrderStatusForm
              initialStatus={order.status}
              onSubmit={(input) => handleStatusSubmit(order.id, input)}
            />
          </div>
        </article>
      ))}
    </div>
  );
}
```

Create `apps/2b-frontend/src/app/orders/page.tsx`:

```tsx
import { MockOrderList } from "@/components/MockOrderList";
import { listMockOrders } from "@/lib/api";

export default async function OrdersPage() {
  const orders = await listMockOrders();

  return (
    <main className="mx-auto max-w-6xl p-8">
      <h1 className="text-2xl font-bold">Mock Orders</h1>
      <MockOrderList initialOrders={orders} />
    </main>
  );
}
```

- [ ] **Step 7: Run 2B tests and typecheck**

Run:

```bash
pnpm --filter @startup-setup-commerce/2b-frontend test
pnpm --filter @startup-setup-commerce/2b-frontend typecheck
```

Expected: both commands exit 0.

- [ ] **Step 8: Commit 2B console**

```bash
git add apps/2b-frontend
git commit -m "feat: add 2b sandbox console"
```

---

## Task 7: Add Minimal Admin Write APIs for Products, Scenes, Hotspots, and Bundles

**Files:**
- Modify: `packages/sandbox-contract/src/index.ts`
- Modify: `services/backend-service/src/sandbox/sandbox.service.ts`
- Modify: `services/backend-service/src/sandbox/admin.controller.ts`
- Modify: `services/backend-service/test/sandbox.e2e-spec.ts`

- [ ] **Step 1: Add DTOs to the shared contract**

Append to `packages/sandbox-contract/src/index.ts`:

```ts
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
  ukReferencePricePence?: number;
  status: ProductStatus;
  notes?: string;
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

export interface CreateBundleInput {
  sceneId: string;
  slug: string;
  title: string;
  description: string;
  products: Array<{ productId: string; quantity: number }>;
  sortOrder?: number;
  enabled?: boolean;
}
```

- [ ] **Step 2: Extend backend tests for admin write APIs**

Add these tests to `services/backend-service/test/sandbox.e2e-spec.ts`:

```ts
it("creates a product from the admin API", async () => {
  const response = await request(app.getHttpServer())
    .post("/admin/products")
    .send({
      slug: "desk-mat",
      name: "桌垫",
      displayNameEn: "Desk Mat",
      imageUrl: "https://images.unsplash.com/photo-2",
      shortDescription: "A desk mat for visual calm.",
      recommendationReason: "Good low-risk add-on.",
      displayPricePence: 1599,
      estimatedCostPence: 500,
      procurementPlatform: "1688",
      procurementSourceName: "Example supplier",
      procurementUrl: "https://example.com/procurement/desk-mat",
      ukReferencePricePence: 2499,
      status: "active",
      notes: "Created by admin test.",
    })
    .expect(201);

  expect(response.body).toMatchObject({
    slug: "desk-mat",
    displayNameEn: "Desk Mat",
    displayPricePence: 1599,
  });
});

it("creates a scene, hotspot, and bundle from the admin API", async () => {
  const productResponse = await request(app.getHttpServer()).get("/public/scenes/programmer-remote-desk");
  const productId = productResponse.body.hotspots[0].products[0].id;

  const sceneResponse = await request(app.getHttpServer())
    .post("/admin/scenes")
    .send({
      slug: "small-room-work-corner",
      title: "Small Room Work Corner",
      description: "A compact corner setup.",
      imageUrl: "https://images.unsplash.com/photo-3",
      status: "active",
      sortOrder: 2,
    })
    .expect(201);

  await request(app.getHttpServer())
    .post("/admin/hotspots")
    .send({
      sceneId: sceneResponse.body.id,
      title: "Desk surface",
      description: "Main work surface.",
      xPercent: 50,
      yPercent: 60,
      productIds: [productId],
      sortOrder: 1,
      enabled: true,
    })
    .expect(201);

  const bundleResponse = await request(app.getHttpServer())
    .post("/admin/bundles")
    .send({
      sceneId: sceneResponse.body.id,
      slug: "corner-starter",
      title: "Corner Starter",
      description: "Minimal small-room bundle.",
      products: [{ productId, quantity: 1 }],
      sortOrder: 1,
      enabled: true,
    })
    .expect(201);

  expect(bundleResponse.body).toMatchObject({
    slug: "corner-starter",
    title: "Corner Starter",
  });
});
```

- [ ] **Step 3: Run backend tests to verify failure**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service test:e2e
```

Expected: FAIL because the admin write endpoints do not exist.

- [ ] **Step 4: Add admin service methods**

Add methods to `SandboxService`:

```ts
async createProduct(input: CreateProductInput) {
  const product = await this.prisma.product.create({
    data: {
      slug: input.slug,
      name: input.name,
      displayNameEn: input.displayNameEn,
      imageUrl: input.imageUrl,
      shortDescription: input.shortDescription,
      recommendationReason: input.recommendationReason,
      displayPricePence: input.displayPricePence ?? null,
      estimatedCostPence: input.estimatedCostPence ?? null,
      procurementPlatform: input.procurementPlatform ?? null,
      procurementSourceName: input.procurementSourceName ?? null,
      procurementUrl: input.procurementUrl ?? null,
      ukReferencePricePence: input.ukReferencePricePence ?? null,
      status: input.status,
      notes: input.notes ?? null,
    },
  });
  return this.toProductDto(product);
}

async createScene(input: CreateSceneInput) {
  return this.prisma.scene.create({
    data: {
      slug: input.slug,
      title: input.title,
      description: input.description,
      imageUrl: input.imageUrl,
      status: input.status,
      sortOrder: input.sortOrder ?? 0,
    },
  });
}

async createHotspot(input: CreateHotspotInput) {
  return this.prisma.hotspot.create({
    data: {
      sceneId: input.sceneId,
      title: input.title,
      description: input.description,
      xPercent: input.xPercent,
      yPercent: input.yPercent,
      sortOrder: input.sortOrder ?? 0,
      enabled: input.enabled ?? true,
      products: {
        create: input.productIds.map((productId) => ({ productId })),
      },
    },
  });
}

async createBundle(input: CreateBundleInput) {
  return this.prisma.bundle.create({
    data: {
      sceneId: input.sceneId,
      slug: input.slug,
      title: input.title,
      description: input.description,
      sortOrder: input.sortOrder ?? 0,
      enabled: input.enabled ?? true,
      products: {
        create: input.products.map((product) => ({
          productId: product.productId,
          quantity: product.quantity,
        })),
      },
    },
  });
}
```

Import the new types at the top of `sandbox.service.ts`:

```ts
import {
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductInput,
  CreatePurchaseIntentInput,
  CreateSceneInput,
  MockOrderDto,
  MockOrderItemSnapshot,
  OrderStatus,
  SceneDetailDto,
  SceneSummaryDto,
  UpdateMockOrderStatusInput,
} from "@startup-setup-commerce/sandbox-contract";
```

- [ ] **Step 5: Add admin controller endpoints**

Add methods to `AdminSandboxController`:

```ts
@Post("products")
createProduct(@Body() body: CreateProductInput) {
  return this.sandboxService.createProduct(body);
}

@Post("scenes")
createScene(@Body() body: CreateSceneInput) {
  return this.sandboxService.createScene(body);
}

@Post("hotspots")
createHotspot(@Body() body: CreateHotspotInput) {
  return this.sandboxService.createHotspot(body);
}

@Post("bundles")
createBundle(@Body() body: CreateBundleInput) {
  return this.sandboxService.createBundle(body);
}
```

Update imports in `admin.controller.ts`:

```ts
import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import {
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductInput,
  CreateSceneInput,
  UpdateMockOrderStatusInput,
} from "@startup-setup-commerce/sandbox-contract";
```

- [ ] **Step 6: Run backend tests and typecheck**

Run:

```bash
pnpm --filter @startup-setup-commerce/backend-service test:e2e
pnpm --filter @startup-setup-commerce/backend-service typecheck
```

Expected: both commands exit 0.

- [ ] **Step 7: Commit admin write APIs**

```bash
git add packages/sandbox-contract services/backend-service
git commit -m "feat: add admin sandbox write APIs"
```

---

## Task 8: Wire 2B Create Forms to Admin Write APIs

**Files:**
- Modify: `apps/2b-frontend/src/lib/api.ts`
- Create: `apps/2b-frontend/src/components/ProductCreateForm.tsx`
- Create: `apps/2b-frontend/src/components/SceneCreateForm.tsx`
- Create: `apps/2b-frontend/src/components/BundleCreateForm.tsx`
- Modify: `apps/2b-frontend/src/app/products/page.tsx`
- Modify: `apps/2b-frontend/src/app/scenes/page.tsx`
- Modify: `apps/2b-frontend/src/app/bundles/page.tsx`

- [ ] **Step 1: Add admin write clients**

Add these functions to `apps/2b-frontend/src/lib/api.ts`:

```ts
import {
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductInput,
  CreateSceneInput,
} from "@startup-setup-commerce/sandbox-contract";

export function createProduct(input: CreateProductInput) {
  return fetchJson("/admin/products", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function createScene(input: CreateSceneInput) {
  return fetchJson("/admin/scenes", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function createHotspot(input: CreateHotspotInput) {
  return fetchJson("/admin/hotspots", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function createBundle(input: CreateBundleInput) {
  return fetchJson("/admin/bundles", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
```

- [ ] **Step 2: Add product create form**

Create `apps/2b-frontend/src/components/ProductCreateForm.tsx`:

```tsx
"use client";

import { useState } from "react";
import { createProduct } from "@/lib/api";

const productPayload = {
  slug: "desk-mat",
  name: "桌垫",
  displayNameEn: "Desk Mat",
  imageUrl: "https://images.unsplash.com/photo-2",
  shortDescription: "A desk mat for visual calm.",
  recommendationReason: "Good low-risk add-on.",
  displayPricePence: 1599,
  estimatedCostPence: 500,
  procurementPlatform: "1688",
  procurementSourceName: "Example supplier",
  procurementUrl: "https://example.com/procurement/desk-mat",
  ukReferencePricePence: 2499,
  status: "active" as const,
  notes: "Created from the sandbox console.",
};

export function ProductCreateForm() {
  const [message, setMessage] = useState<string | null>(null);

  async function handleClick() {
    await createProduct(productPayload);
    setMessage("Product saved. Refresh the scene or attach it to a hotspot to expose it on 2C.");
  }

  return (
    <section className="mt-6 rounded-xl border p-4">
      <h2 className="text-lg font-semibold">Create test product</h2>
      <p className="mt-2 text-sm text-slate-600">Creates Desk Mat as a seeded-style product.</p>
      <button type="button" onClick={handleClick} className="mt-4 rounded bg-slate-900 px-3 py-2 text-white">
        Create Desk Mat
      </button>
      {message ? <p className="mt-3 text-sm text-emerald-700">{message}</p> : null}
    </section>
  );
}
```

Replace `apps/2b-frontend/src/app/products/page.tsx`:

```tsx
import { ProductCreateForm } from "@/components/ProductCreateForm";

export default function ProductsPage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">Products</h1>
      <p className="mt-2 text-slate-600">
        Create one test product, then attach it to a hotspot from the Scenes page.
      </p>
      <ProductCreateForm />
    </main>
  );
}
```

- [ ] **Step 3: Add scene and hotspot create form**

Create `apps/2b-frontend/src/components/SceneCreateForm.tsx`:

```tsx
"use client";

import { useState } from "react";
import { createScene } from "@/lib/api";

const scenePayload = {
  slug: "small-room-work-corner",
  title: "Small Room Work Corner",
  description: "A compact corner setup.",
  imageUrl: "https://images.unsplash.com/photo-3",
  status: "active" as const,
  sortOrder: 2,
};

export function SceneCreateForm() {
  const [message, setMessage] = useState<string | null>(null);

  async function handleClick() {
    await createScene(scenePayload);
    setMessage("Scene saved. Add hotspots before using it as a 2C flow.");
  }

  return (
    <section className="mt-6 rounded-xl border p-4">
      <h2 className="text-lg font-semibold">Create test scene</h2>
      <p className="mt-2 text-sm text-slate-600">Creates Small Room Work Corner.</p>
      <button type="button" onClick={handleClick} className="mt-4 rounded bg-slate-900 px-3 py-2 text-white">
        Create Small Room Work Corner
      </button>
      {message ? <p className="mt-3 text-sm text-emerald-700">{message}</p> : null}
    </section>
  );
}
```

Replace `apps/2b-frontend/src/app/scenes/page.tsx`:

```tsx
import { SceneCreateForm } from "@/components/SceneCreateForm";
import { listAdminScenes } from "@/lib/api";

export default async function ScenesPage() {
  const scenes = await listAdminScenes();

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">Scenes</h1>
      <SceneCreateForm />
      <div className="mt-6 grid gap-4">
        {scenes.map((scene) => (
          <article key={scene.id} className="rounded-xl border p-4">
            <h2 className="font-semibold">{scene.title}</h2>
            <p className="text-slate-600">{scene.description}</p>
            <p className="text-sm text-slate-500">Status: {scene.status}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Add bundle create form**

Create `apps/2b-frontend/src/components/BundleCreateForm.tsx`:

```tsx
"use client";

import { FormEvent, useState } from "react";
import { createBundle } from "@/lib/api";

export function BundleCreateForm() {
  const [sceneId, setSceneId] = useState("");
  const [productId, setProductId] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await createBundle({
      sceneId,
      slug: "corner-starter",
      title: "Corner Starter",
      description: "Minimal small-room bundle.",
      products: [{ productId, quantity: 1 }],
      sortOrder: 1,
      enabled: true,
    });
    setMessage("Bundle saved. It can now act as a psychological anchor on the scene page.");
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 grid gap-3 rounded-xl border p-4">
      <h2 className="text-lg font-semibold">Create corner starter bundle</h2>
      <label className="grid gap-1">
        <span>Scene ID</span>
        <input value={sceneId} onChange={(event) => setSceneId(event.target.value)} className="rounded border px-3 py-2" />
      </label>
      <label className="grid gap-1">
        <span>Product ID</span>
        <input value={productId} onChange={(event) => setProductId(event.target.value)} className="rounded border px-3 py-2" />
      </label>
      <button type="submit" className="rounded bg-slate-900 px-3 py-2 text-white">
        Create Bundle
      </button>
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
    </form>
  );
}
```

Replace `apps/2b-frontend/src/app/bundles/page.tsx`:

```tsx
import { BundleCreateForm } from "@/components/BundleCreateForm";

export default function BundlesPage() {
  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">Bundles</h1>
      <p className="mt-2 text-slate-600">
        Create one test bundle by pasting a Scene ID and Product ID from the backend data.
      </p>
      <BundleCreateForm />
    </main>
  );
}
```

- [ ] **Step 5: Run 2B checks**

Run:

```bash
pnpm --filter @startup-setup-commerce/2b-frontend test
pnpm --filter @startup-setup-commerce/2b-frontend typecheck
```

Expected: both commands exit 0.

- [ ] **Step 6: Commit 2B write forms**

```bash
git add apps/2b-frontend
git commit -m "feat: wire 2b sandbox create forms"
```

---

## Task 9: End-to-End Verification and Documentation

**Files:**
- Create: `docs/superpowers/reports/2026-06-25-business-sandbox-v0.1-verification.md`
- Modify: `README.md` only if the current user-owned edits are still compatible and the user approves updating the root quick links.

- [ ] **Step 1: Start backend and seed data**

Run in terminal 1:

```bash
cp .env.example services/backend-service/.env
pnpm --filter @startup-setup-commerce/backend-service prisma:migrate --name init_business_sandbox
pnpm --filter @startup-setup-commerce/backend-service prisma:seed
pnpm --filter @startup-setup-commerce/backend-service dev
```

Expected: backend listens on `http://localhost:4000`.

- [ ] **Step 2: Start 2C frontend**

Run in terminal 2:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000 pnpm --filter @startup-setup-commerce/2c-frontend dev
```

Expected: 2C runs on `http://localhost:3000`.

- [ ] **Step 3: Start 2B frontend**

Run in terminal 3:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000 pnpm --filter @startup-setup-commerce/2b-frontend dev
```

Expected: 2B runs on `http://localhost:3001`.

- [ ] **Step 4: Verify backend APIs directly**

Run:

```bash
curl http://localhost:4000/public/scenes
curl http://localhost:4000/public/scenes/programmer-remote-desk
curl http://localhost:4000/admin/mock-orders
```

Expected:

- `/public/scenes` returns at least one active scene.
- `/public/scenes/programmer-remote-desk` returns hotspots and bundles.
- `/admin/mock-orders` returns an array.

- [ ] **Step 5: Verify the 2C manual flow**

In browser:

1. Open `http://localhost:3000`.
2. Click `Programmer Remote Work Desk`.
3. Click at least one hotspot.
4. Add one active product.
5. Add the `Clean Coding Desk Starter` bundle.
6. Confirm the missing-price product shows `Price pending` and cannot be added.
7. Submit purchase intent.
8. Confirm the success message includes an order number and says no payment was taken.

- [ ] **Step 6: Verify the 2B manual flow**

In browser:

1. Open `http://localhost:3001`.
2. Open `Mock Orders`.
3. Confirm the purchase intent from 2C appears as a mock order.
4. Update its status to `reviewing`.
5. Add internal note `Operator is checking procurement manually.`
6. Refresh the page.
7. Confirm status and internal note persist.

- [ ] **Step 7: Run full automated checks**

Run:

```bash
pnpm test
pnpm typecheck
pnpm lint
```

Expected: all commands exit 0. If `next lint` is unavailable in the installed Next.js version, replace frontend lint scripts with `eslint .` and rerun `pnpm lint`.

- [ ] **Step 8: Write verification report**

Create `docs/superpowers/reports/2026-06-25-business-sandbox-v0.1-verification.md`:

```markdown
# Business Sandbox v0.1 Verification Report

Date: 2026-06-25

## Automated Checks

- `pnpm test`: PASS
- `pnpm typecheck`: PASS
- `pnpm lint`: PASS

## Manual Flow

- 2C scene list loaded: PASS
- 2C programmer desk scene loaded: PASS
- Hotspot product selection worked: PASS
- Bundle add worked: PASS
- Missing-price product was blocked: PASS
- Purchase intent submitted: PASS
- 2B mock order appeared: PASS
- 2B status update persisted: PASS

## Notes

The v0.1 sandbox is local-only. It does not include real payment, real logistics, supplier automation, cloud deployment, RBAC, or AI workflow automation.
```

- [ ] **Step 9: Commit verification report**

```bash
git add docs/superpowers/reports/2026-06-25-business-sandbox-v0.1-verification.md
git commit -m "docs: verify business sandbox v0.1"
```

---

## Plan Self-Review

### Spec coverage

- Goal and positioning as business sandbox: covered by Tasks 1–9.
- 2C scene browsing, hotspots, product cards, bundles, cart, purchase intent: covered by Task 5.
- 2B product/scene/bundle/order console: covered by Tasks 6 and 8.
- Backend as single source of truth: covered by Tasks 3, 4, and 7.
- Product procurement fields as Product fields, not supplier model: covered by Task 3 Prisma schema and Task 2 contract.
- MockOrder with item snapshots: covered by Tasks 2, 3, and 4.
- Order status flow: covered by Tasks 2, 4, 6, and 9.
- Missing price behavior: covered by Tasks 4, 5, and 9.
- Non-goals: preserved; no task adds payment, logistics, AWS, supplier automation, RBAC, or AI automation.

### Placeholder scan

No placeholder markers remain in executable task steps. Scope exclusions are named as explicit v0.1 non-goals or post-v0.1 upgrades from the approved design spec.

### Type consistency

The shared contract defines the canonical names used across the plan:

- `ProductDto`
- `SceneSummaryDto`
- `SceneDetailDto`
- `BundleDto`
- `CreatePurchaseIntentInput`
- `MockOrderDto`
- `UpdateMockOrderStatusInput`
- `CreateProductInput`
- `CreateSceneInput`
- `CreateHotspotInput`
- `CreateBundleInput`

Backend, 2C, and 2B tasks refer to these same names.
