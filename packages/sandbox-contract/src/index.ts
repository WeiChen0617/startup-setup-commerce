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
  alternativeProduct: PublicProductDto;
}

export interface AdminProductAlternativeDto extends ProductAlternativeDto {
  internalNote: string | null;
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
  alternatives: AdminProductAlternativeDto[];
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

export interface UpdateProductInput {
  slug?: string;
  name?: string;
  displayNameEn?: string;
  imageUrl?: string;
  shortDescription?: string;
  recommendationReason?: string;
  displayPricePence?: number | null;
  estimatedCostPence?: number | null;
  procurementPlatform?: string | null;
  procurementSourceName?: string | null;
  procurementUrl?: string | null;
  supplierMoq?: string | null;
  supplierShipFrom?: string | null;
  supplierConfidence?: SupplierConfidence;
  supplierCheckedAt?: string | null;
  supplierRiskTags?: string[];
  supplierNotes?: string | null;
  ukReferencePricePence?: number | null;
  ukReferencePlatform?: string | null;
  ukReferenceUrl?: string | null;
  ukReferenceCheckedAt?: string | null;
  ukReferenceConfidence?: SupplierConfidence;
  ukReferenceNotes?: string | null;
  status?: ProductStatus;
  curationStatus?: CurationStatus;
  curationReason?: string | null;
  rejectionReason?: string | null;
  riskTags?: string[];
  internalConclusion?: string | null;
  frontendTitle?: string | null;
  frontendSubtitle?: string | null;
  sceneFitDescription?: string | null;
  problemSolved?: string | null;
  audienceFit?: string | null;
  audienceMisfit?: string | null;
  setupRole?: string | null;
  detailDescription?: string | null;
  aiProductCopyDraft?: string | null;
  aiCurationDraft?: string | null;
  faqDraft?: string | null;
  notes?: string | null;
}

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

export interface UpdateBundleInput {
  sceneId?: string;
  slug?: string;
  title?: string;
  description?: string;
  tier?: BundleTier | null;
  sceneTags?: string[];
  budgetPositioning?: string | null;
  audienceFit?: string | null;
  purchaseOrderNote?: string | null;
  displayCopy?: string | null;
  aiCopyDraft?: string | null;
  products?: BundleProductInput[];
  sortOrder?: number;
  enabled?: boolean;
}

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

export interface UpdateAssetInput {
  ownerType?: AssetOwnerType;
  ownerId?: string;
  url?: string;
  usage?: AssetUsage;
  notes?: string | null;
  sortOrder?: number;
}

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
