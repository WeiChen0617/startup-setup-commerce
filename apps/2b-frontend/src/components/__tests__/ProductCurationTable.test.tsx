import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { AdminProductDto } from "@startup-setup-commerce/sandbox-contract";
import { ProductCurationTable } from "../ProductCurationTable";

const product: AdminProductDto = {
  id: "product-123",
  slug: "standing-desk-lamp",
  name: "护眼台灯",
  displayNameEn: "Standing Desk Lamp",
  imageUrl: "https://example.com/lamp.jpg",
  shortDescription: "Warm desk lighting for focused work.",
  recommendationReason: "High-value visual upgrade for remote setup bundles.",
  displayPricePence: 4599,
  status: "draft",
  curationStatus: "candidate",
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
  internalConclusion: "Keep in candidate review.",
  aiProductCopyDraft: null,
  aiCurationDraft: null,
  faqDraft: null,
  notes: null,
};

describe("ProductCurationTable", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows commercial curation fields and links to product detail", () => {
    render(<ProductCurationTable products={[product]} />);

    expect(screen.getByText("Standing Desk Lamp")).toBeInTheDocument();
    expect(screen.getByText("candidate")).toBeInTheDocument();
    expect(screen.getByText("draft")).toBeInTheDocument();
    expect(screen.getByText("£45.99")).toBeInTheDocument();
    expect(screen.getByText("£18.00")).toBeInTheDocument();
    expect(screen.getByText("£79.99")).toBeInTheDocument();
    expect(screen.getByText("high")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View Standing Desk Lamp" })).toHaveAttribute(
      "href",
      "/products/product-123",
    );
  });
});
