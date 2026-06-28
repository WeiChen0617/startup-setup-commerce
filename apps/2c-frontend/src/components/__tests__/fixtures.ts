import type {
  BundleDto,
  MockOrderDto,
  ProductDetailDto,
  PublicProductDto,
} from "@startup-setup-commerce/sandbox-contract";

export function createPublicProduct(
  overrides: Partial<PublicProductDto> = {},
): PublicProductDto {
  return {
    id: "product-keyboard",
    slug: "compact-mechanical-keyboard",
    name: "紧凑机械键盘",
    displayNameEn: "Compact Mechanical Keyboard",
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3",
    shortDescription: "Small-footprint keyboard for compact desks.",
    recommendationReason: "Creates the strongest perceived upgrade for a programmer desk.",
    displayPricePence: 4999,
    status: "active",
    curationStatus: "approved",
    frontendTitle: "Tiny keyboard, bigger desk",
    frontendSubtitle: "A compact anchor for focused coding sessions.",
    sceneFitDescription: "Works well in a small remote-work desk setup.",
    problemSolved: "Frees up desk space without losing typing comfort.",
    audienceFit: "Programmers who want a compact, tidy desk.",
    audienceMisfit: "People who need a full numpad every day.",
    setupRole: "typing anchor",
    detailDescription: "A compact mechanical keyboard positioned as the starter desk upgrade.",
    assets: [],
    alternatives: [],
    ...overrides,
  };
}

export function createBundle(overrides: Partial<BundleDto> = {}): BundleDto {
  const product = createPublicProduct();

  return {
    id: "bundle-starter",
    slug: "programmer-starter",
    title: "Programmer Starter",
    description: "A low-friction first remote desk bundle.",
    tier: "starter",
    sceneTags: ["small room", "quiet typing"],
    budgetPositioning: "Entry budget",
    audienceFit: "New remote workers",
    purchaseOrderNote: "Start with typing, then add lighting.",
    displayCopy: "A practical first setup without over-buying.",
    products: [{ ...product, quantity: 1, purchaseOrder: 1 }],
    assets: [],
    sortOrder: 1,
    enabled: true,
    ...overrides,
  };
}

export function createProductDetail(
  overrides: Partial<ProductDetailDto> = {},
): ProductDetailDto {
  const alternativeProduct = createPublicProduct({
    id: "product-low-profile-keyboard",
    slug: "low-profile-keyboard",
    displayNameEn: "Low Profile Keyboard",
  });

  return {
    ...createPublicProduct(),
    assets: [
      {
        id: "asset-detail",
        ownerType: "product",
        ownerId: "product-keyboard",
        url: "https://example.com/detail.jpg",
        usage: "detail_image",
        notes: "Detail view",
        sortOrder: 1,
      },
    ],
    alternatives: [
      {
        id: "alternative-1",
        sourceProductId: "product-keyboard",
        alternativeProductId: alternativeProduct.id,
        reason: "Better for laptop-like typing preference.",
        useCase: "Low-profile desk setups",
        publicLabel: "Low-profile alternative",
        alternativeProduct,
      },
    ],
    bundles: [
      {
        id: "bundle-starter",
        slug: "programmer-starter",
        title: "Programmer Starter",
        tier: "starter",
        sceneTags: ["small room"],
      },
    ],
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
        productId: "product-keyboard",
        slug: "compact-mechanical-keyboard",
        displayNameEn: "Compact Mechanical Keyboard",
        imageUrl: "https://example.com/keyboard.jpg",
        displayPricePence: 4999,
        quantity: 1,
        recommendationReason: "Strong starter upgrade.",
        setupRole: "typing anchor",
      },
    ],
    totalPricePence: 4999,
    contactName: null,
    contactEmail: "ada@example.com",
    userNote: null,
    budgetRange: "100-200",
    useCase: "gaming",
    preferenceTags: ["quiet typing"],
    internalNote: null,
    operatorNote: null,
    operatorConclusion: null,
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    ...overrides,
  };
}
