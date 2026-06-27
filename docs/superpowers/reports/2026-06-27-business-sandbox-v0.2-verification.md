# Business Sandbox v0.2 Verification Report

Date: 2026-06-27

## Automated Checks

- `pnpm test`: PASS
  - Contract type test passed.
  - Backend e2e suite passed: 16 tests.
  - 2B frontend suite passed: 8 files, 10 tests.
  - 2C frontend suite passed: 4 files, 6 tests.
- `pnpm typecheck`: PASS
- `pnpm lint`: PASS
- `NEXT_TELEMETRY_DISABLED=1 pnpm -r --if-present build`: PASS

## Database Preparation

- `DATABASE_URL="file:./dev.db" pnpm exec prisma migrate deploy`: PASS
- `DATABASE_URL="file:./dev.db" pnpm exec prisma db seed`: PASS
- Seed output included `programmer-remote-desk`, 15 products, three tiered bundles, alternatives, assets, prompts, and one mock order.

## Runtime Services

- Backend dev server on `http://localhost:4000`: PASS
- 2C dev server on `http://localhost:3000`: PASS
- 2B dev server on `http://localhost:3001`: PASS

## API Verification

- Public scene filters to approved active products: PASS
  - Runtime smoke found 10 public scene products, all approved and active.
- Public product detail hides supplier/cost/UK reference fields: PASS
  - Checked `procurementUrl`, `estimatedCostPence`, and `ukReferencePricePence` are absent from `/public/products/compact-mechanical-keyboard`.
- Admin product curation fields available: PASS
  - `/admin/products` returned supplier and curation fields for 15 products.
- Bundle tiers available: PASS
  - `/admin/bundles` returned three bundles with tiers.
- Prompt templates available: PASS
  - `/admin/prompt-templates` returned three prompt templates.
- Purchase intent stores budget/use case/preference tags: PASS
  - Runtime smoke created a mock order with `budgetRange`, `useCase`, and `preferenceTags`.

## Runtime Page Verification

- 2C home page renders the scene entry: PASS
- 2C scene page renders tiered bundles and purchase-intent form: PASS
- 2C product detail renders bundle membership, alternatives, and add-to-setup action: PASS
- 2B product candidate pool renders commercial curation fields: PASS
- 2B product detail renders status actions, editor, alternatives, URL assets, and prompts: PASS
- 2B bundle page renders tier editor and prompt panel: PASS
- 2B orders page renders buyer context and operator feedback controls: PASS

## Browser and Operator Flow

- 2B candidate pool works: PASS
- 2B product detail edit persists supplier confidence, UK reference platform, scene fit description, and internal conclusion: PASS
- 2B bundle tier editor persistence was verified through the same backend route used by the UI: PASS
- 2C scene page shows Starter/Balanced/Pro bundles: PASS
- 2C product detail shows scene-fit copy and alternatives: PASS
- 2C purchase intent submits with optional feedback fields: PASS
- 2B order feedback stores operator conclusion and persists after refetch: PASS

## Fix Found During Verification

Runtime verification found that the seeded mock order still used a v0.1-style `itemsSnapshot` object. This caused `/admin/mock-orders` to return `500` after seeding a local dev database. The seed was updated to create v0.2 `MockOrderItemSnapshot[]` entries, and a backend e2e regression test now verifies the seeded order can be listed by the admin API.

## Notes

v0.2 remains local-only. It does not include payment, logistics, supplier API integration, AI API calls, file uploads, RBAC, or production deployment.

Some commands required running outside the filesystem/network sandbox because local dev servers, `tsx`, and localhost HTTP checks need local IPC or port access. The rerun commands passed after the expected sandbox restrictions were removed.
