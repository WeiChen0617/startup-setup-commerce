import type {
  AdminBundleDto,
  AdminProductAlternativeDto,
  AdminProductDto,
  MockOrderDto,
  PromptTemplateDto,
  SandboxAssetDto,
} from "@startup-setup-commerce/sandbox-contract";

export function createAdminProduct(
  overrides: Partial<AdminProductDto> = {},
): AdminProductDto {
  return {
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
    ...overrides,
  };
}

export function createAdminBundle(
  overrides: Partial<AdminBundleDto> = {},
): AdminBundleDto {
  const product = createAdminProduct();

  return {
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
    ...overrides,
  };
}

export function createProductAlternative(
  overrides: Partial<AdminProductAlternativeDto> = {},
): AdminProductAlternativeDto {
  const alternativeProduct = createAdminProduct({
    id: "product-2",
    slug: "desk-mat",
    displayNameEn: "Desk Mat",
  });

  return {
    id: "alternative-1",
    sourceProductId: "product-1",
    alternativeProductId: "product-2",
    reason: "Lower-cost desk styling option.",
    useCase: "Budget home-office setup",
    publicLabel: "Budget alternative",
    internalNote: "Good fallback if lamps are out of stock.",
    alternativeProduct,
    ...overrides,
  };
}

export function createSandboxAsset(
  overrides: Partial<SandboxAssetDto> = {},
): SandboxAssetDto {
  return {
    id: "asset-1",
    ownerType: "product",
    ownerId: "product-1",
    url: "https://example.com/lamp.jpg",
    usage: "product_image",
    notes: "Hero product image.",
    sortOrder: 1,
    ...overrides,
  };
}

export function createPromptTemplate(
  overrides: Partial<PromptTemplateDto> = {},
): PromptTemplateDto {
  return {
    id: "template-1",
    slug: "product-copy",
    title: "Product copy",
    templateType: "product_copy",
    body: "Write product copy for {{product.name}}",
    sortOrder: 1,
    enabled: true,
    ...overrides,
  };
}

export function createMockOrder(overrides: Partial<MockOrderDto> = {}): MockOrderDto {
  return {
    id: "order-1",
    orderNumber: "MOCK-001",
    status: "submitted",
    items: [
      {
        productId: "product-1",
        slug: "standing-desk-lamp",
        displayNameEn: "Standing Desk Lamp",
        imageUrl: "https://example.com/lamp.jpg",
        displayPricePence: 4599,
        quantity: 1,
        recommendationReason: "High-value visual upgrade.",
        setupRole: "lighting",
      },
    ],
    totalPricePence: 4599,
    contactName: "Ada",
    contactEmail: "ada@example.com",
    userNote: "Need a calm desk setup.",
    budgetRange: "£100-£200",
    useCase: "Home office",
    preferenceTags: ["calm", "compact"],
    internalNote: "Manual review needed.",
    operatorNote: "Check stock before confirming.",
    operatorConclusion: "Likely suitable.",
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    ...overrides,
  };
}
