import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type {
  AdminBundleDto,
  AdminProductDto,
} from "@startup-setup-commerce/sandbox-contract";
import { BundleTierEditor } from "../BundleTierEditor";

const product: AdminProductDto = {
  id: "product-1",
  slug: "standing-desk-lamp",
  name: "护眼台灯",
  displayNameEn: "Standing Desk Lamp",
  imageUrl: "https://example.com/lamp.jpg",
  shortDescription: "Warm desk lighting for focused work.",
  recommendationReason: "High-value visual upgrade for remote setup bundles.",
  displayPricePence: 4599,
  status: "active",
  curationStatus: "approved",
  frontendTitle: "Better light, calmer desk",
  frontendSubtitle: "A soft lighting anchor for evening work.",
  sceneFitDescription: "Fits compact home-office desks.",
  problemSolved: "Improves low-light video calls.",
  audienceFit: "Remote founders and makers.",
  audienceMisfit: "Users who already have fixed studio lighting.",
  setupRole: "lighting",
  detailDescription: "A focused desk lamp with compact footprint.",
  assets: [],
  alternatives: [],
  estimatedCostPence: 1800,
  procurementPlatform: "1688",
  procurementSourceName: "Shenzhen Lighting Co.",
  procurementUrl: "https://example.com/procurement/lamp",
  supplierMoq: "2 units",
  supplierShipFrom: "Shenzhen",
  supplierConfidence: "high",
  supplierCheckedAt: null,
  supplierRiskTags: [],
  supplierNotes: "Stable sample supplier.",
  ukReferencePricePence: 7999,
  ukReferencePlatform: "Amazon UK",
  ukReferenceUrl: "https://example.com/uk/lamp",
  ukReferenceCheckedAt: null,
  ukReferenceConfidence: "medium",
  ukReferenceNotes: null,
  curationReason: "Strong margin and clear scene fit.",
  rejectionReason: null,
  riskTags: [],
  internalConclusion: "Keep in approved review.",
  aiProductCopyDraft: null,
  aiCurationDraft: null,
  faqDraft: null,
  notes: null,
};

const bundle: AdminBundleDto = {
  id: "bundle-1",
  slug: "starter-lighting",
  title: "Starter Lighting",
  description: "A starter lighting bundle.",
  tier: "starter",
  sceneTags: ["home-office"],
  budgetPositioning: "Entry budget",
  audienceFit: "First-time founders",
  purchaseOrderNote: "Start with lighting.",
  displayCopy: "A simple way to improve remote work calls.",
  aiCopyDraft: null,
  products: [{ ...product, quantity: 1, purchaseOrder: 1 }],
  assets: [],
  sortOrder: 1,
  enabled: true,
};

describe("BundleTierEditor", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows tier sections and bundle product controls", () => {
    render(<BundleTierEditor bundles={[bundle]} products={[product]} />);

    expect(screen.getByText("Starter")).toBeInTheDocument();
    expect(screen.getByLabelText("Product")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save bundle" })).toBeInTheDocument();
  });
});
