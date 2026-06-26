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
