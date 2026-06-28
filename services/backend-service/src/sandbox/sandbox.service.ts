import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import {
  Bundle,
  BundleProduct,
  MockOrder,
  Prisma,
  Product,
  ProductAlternative,
  PromptTemplate,
  SandboxAsset,
} from "@prisma/client";
import { randomUUID } from "node:crypto";
import type {
  AdminBundleDto,
  AdminProductAlternativeDto,
  AdminProductDto,
  AssetOwnerType,
  AssetUsage,
  BundleDto,
  BundleProductInput,
  BundleTier,
  CreateAssetInput,
  CreateBundleInput,
  CreateHotspotInput,
  CreateProductAlternativeInput,
  CreateProductInput,
  CreatePurchaseIntentInput,
  CreateSceneInput,
  CurationStatus,
  MockOrderDto,
  MockOrderItemSnapshot,
  OrderStatus,
  ProductAlternativeDto,
  ProductDetailDto,
  ProductStatus,
  PromptTemplateDto,
  PromptTemplateType,
  PublicProductDto,
  RejectProductInput,
  RenderedPromptDto,
  RenderPromptInput,
  SandboxAssetDto,
  SceneDetailDto,
  SceneStatus,
  SceneSummaryDto,
  SupplierConfidence,
  UpdateAssetInput,
  UpdateBundleInput,
  UpdateMockOrderFeedbackInput,
  UpdateMockOrderStatusInput,
  UpdateProductInput,
} from "@startup-setup-commerce/sandbox-contract";
import { PrismaService } from "../prisma/prisma.service";

const SCENE_STATUSES = ["draft", "active", "inactive"] as const satisfies readonly SceneStatus[];
const PRODUCT_STATUSES = [
  "draft",
  "active",
  "inactive",
  "missing_price",
  "unavailable",
] as const satisfies readonly ProductStatus[];
const CURATION_STATUSES = [
  "candidate",
  "approved",
  "rejected",
] as const satisfies readonly CurationStatus[];
const ORDER_STATUSES = [
  "draft",
  "submitted",
  "reviewing",
  "sourcing",
  "confirmed",
  "cancelled",
  "completed",
] as const satisfies readonly OrderStatus[];
const BUNDLE_TIERS = ["starter", "balanced", "pro"] as const satisfies readonly BundleTier[];
const SUPPLIER_CONFIDENCES = [
  "unknown",
  "low",
  "medium",
  "high",
] as const satisfies readonly SupplierConfidence[];
const ASSET_USAGES = [
  "product_image",
  "scene_image",
  "detail_image",
  "reference_image",
  "social_preview",
] as const satisfies readonly AssetUsage[];
const ASSET_OWNER_TYPES = ["product", "scene", "bundle"] as const satisfies readonly AssetOwnerType[];
const PROMPT_TEMPLATE_TYPES = [
  "product_copy",
  "curation_judgment",
  "bundle_copy",
] as const satisfies readonly PromptTemplateType[];

const ACTIVE_SCENE_STATUS: SceneStatus = "active";
const ACTIVE_PRODUCT_STATUS: ProductStatus = "active";
const APPROVED_CURATION_STATUS: CurationStatus = "approved";
const REJECTED_CURATION_STATUS: CurationStatus = "rejected";
const SUBMITTED_ORDER_STATUS: OrderStatus = "submitted";

const LEGACY_ASSET_USAGE_MAP: Record<string, AssetUsage> = {
  "bundle-card": "social_preview",
  "bundle-detail": "detail_image",
  catalog: "product_image",
  hero: "scene_image",
};

const LEGACY_PROMPT_TEMPLATE_TYPE_MAP: Record<string, PromptTemplateType> = {
  "bundle-copy": "bundle_copy",
  "curation-judgment": "curation_judgment",
  "product-copy": "product_copy",
};

type ProductAlternativeWithProduct = ProductAlternative & {
  alternativeProduct: Product;
};

type BundleWithProducts = Bundle & {
  products: Array<BundleProduct & { product: Product }>;
};

type PromptBundle = Bundle & {
  scene: { slug: string };
};

@Injectable()
export class SandboxService {
  constructor(private readonly prisma: PrismaService) {}

  async listPublicScenes(): Promise<SceneSummaryDto[]> {
    const scenes = await this.prisma.scene.findMany({
      where: { status: ACTIVE_SCENE_STATUS },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });

    return scenes.map((scene) => this.toSceneSummaryDto(scene));
  }

  async getPublicScene(slug: string): Promise<SceneDetailDto> {
    const scene = await this.prisma.scene.findFirst({
      where: {
        slug,
        status: ACTIVE_SCENE_STATUS,
      },
      include: {
        hotspots: {
          where: { enabled: true },
          include: {
            products: {
              where: {
                product: {
                  curationStatus: APPROVED_CURATION_STATUS,
                  status: ACTIVE_PRODUCT_STATUS,
                },
              },
              include: {
                product: true,
              },
            },
          },
          orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
        },
        bundles: {
          where: { enabled: true },
          include: {
            products: {
              where: {
                product: {
                  curationStatus: APPROVED_CURATION_STATUS,
                  status: ACTIVE_PRODUCT_STATUS,
                },
              },
              include: {
                product: true,
              },
              orderBy: [{ purchaseOrder: "asc" }],
            },
          },
          orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
        },
      },
    });

    if (!scene) {
      throw new NotFoundException(`Active scene not found: ${slug}`);
    }

    const bundleIds = scene.bundles.map((bundle) => bundle.id);
    const productIds = [
      ...new Set([
        ...scene.hotspots.flatMap((hotspot) => hotspot.products.map((link) => link.productId)),
        ...scene.bundles.flatMap((bundle) => bundle.products.map((link) => link.productId)),
      ]),
    ];
    const assetsByOwner = await this.getAssetsByOwner([
      { ownerType: "scene", ownerIds: [scene.id] },
      { ownerType: "bundle", ownerIds: bundleIds },
      { ownerType: "product", ownerIds: productIds },
    ]);

    const bundles = scene.bundles
      .map((bundle) => ({
        ...this.toBundleDto(bundle, assetsByOwner, { publicOnly: true }),
      }))
      .filter((bundle) => bundle.products.length > 0);

    return {
      ...this.toSceneSummaryDto(scene),
      hotspots: scene.hotspots.map((hotspot) => ({
        id: hotspot.id,
        title: hotspot.title,
        description: hotspot.description,
        xPercent: hotspot.xPercent,
        yPercent: hotspot.yPercent,
        products: hotspot.products.map((link) =>
          this.toPublicProductDto(
            link.product,
            assetsByOwner.get(this.assetKey("product", link.product.id)) ?? [],
            [],
          ),
        ),
        sortOrder: hotspot.sortOrder,
        enabled: hotspot.enabled,
      })),
      bundles,
      assets: this.toAssetDtos(assetsByOwner.get(this.assetKey("scene", scene.id)) ?? []),
    };
  }

  async getPublicProduct(slug: string): Promise<ProductDetailDto> {
    const product = await this.prisma.product.findFirst({
      where: {
        slug,
        curationStatus: APPROVED_CURATION_STATUS,
        status: ACTIVE_PRODUCT_STATUS,
      },
      include: {
        alternativesFrom: {
          where: {
            alternativeProduct: {
              curationStatus: APPROVED_CURATION_STATUS,
              status: ACTIVE_PRODUCT_STATUS,
            },
          },
          include: { alternativeProduct: true },
          orderBy: [{ publicLabel: "asc" }],
        },
        bundleLinks: {
          where: {
            bundle: {
              enabled: true,
              scene: { status: ACTIVE_SCENE_STATUS },
            },
          },
          include: { bundle: true },
          orderBy: [{ purchaseOrder: "asc" }],
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Public product not found: ${slug}`);
    }

    const assets = await this.prisma.sandboxAsset.findMany({
      where: {
        ownerType: "product",
        ownerId: product.id,
      },
      orderBy: [{ sortOrder: "asc" }, { url: "asc" }],
    });

    return {
      ...this.toPublicProductDto(product, assets, product.alternativesFrom),
      bundles: product.bundleLinks.map((link) => ({
        id: link.bundle.id,
        slug: link.bundle.slug,
        title: link.bundle.title,
        tier: this.toOptionalBundleTier(link.bundle.tier),
        sceneTags: this.parseStringList(link.bundle.sceneTags),
      })),
    };
  }

  async createPurchaseIntent(input: CreatePurchaseIntentInput): Promise<MockOrderDto> {
    const items = this.normalizePurchaseItems(input);
    const contactName = this.normalizeOptionalStringField(input.contactName, "contactName");
    const contactEmail = this.normalizeOptionalStringField(input.contactEmail, "contactEmail");
    const userNote = this.normalizeOptionalStringField(input.userNote, "userNote");
    const budgetRange = this.normalizeOptionalStringField(input.budgetRange, "budgetRange");
    const useCase = this.normalizeOptionalStringField(input.useCase, "useCase");
    const preferenceTags = this.normalizePreferenceTags(input.preferenceTags);
    const productIds = [...new Set(items.map((item) => item.productId))];
    const products = await this.prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
    });
    const productsById = new Map(products.map((product) => [product.id, product]));

    const itemSnapshots = items.map((item) => {
      const product = productsById.get(item.productId);

      if (!product) {
        throw new BadRequestException(`Product not found: ${item.productId}`);
      }
      if (product.status !== ACTIVE_PRODUCT_STATUS) {
        throw new BadRequestException(`Product is not active: ${item.productId}`);
      }
      if (product.displayPricePence === null) {
        throw new BadRequestException(`Product is missing a display price: ${item.productId}`);
      }

      return {
        productId: product.id,
        slug: product.slug,
        displayNameEn: product.displayNameEn,
        imageUrl: product.imageUrl,
        displayPricePence: product.displayPricePence,
        quantity: item.quantity,
        recommendationReason: product.recommendationReason,
        setupRole: product.setupRole,
      } satisfies MockOrderItemSnapshot;
    });
    const totalPricePence = itemSnapshots.reduce(
      (total, item) => total + item.displayPricePence * item.quantity,
      0,
    );

    const order = await this.prisma.mockOrder.create({
      data: {
        orderNumber: this.createOrderNumber(),
        status: SUBMITTED_ORDER_STATUS,
        itemsSnapshot: JSON.stringify(itemSnapshots),
        totalPricePence,
        contactName,
        contactEmail,
        userNote,
        budgetRange,
        useCase,
        preferenceTags: this.encodeStringList(preferenceTags),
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
    const body = this.requireBody(input);
    const status = this.parseOrderStatus(body.status);

    const existingOrder = await this.prisma.mockOrder.findUnique({
      where: { id: orderId },
    });

    if (!existingOrder) {
      throw new NotFoundException(`Mock order not found: ${orderId}`);
    }

    const data: Prisma.MockOrderUpdateInput = { status };

    if ("internalNote" in body) {
      data.internalNote = this.optionalString(body, "internalNote");
    }

    const order = await this.prisma.mockOrder.update({
      where: { id: orderId },
      data,
    });

    return this.toMockOrderDto(order);
  }

  async updateMockOrderFeedback(
    orderId: string,
    input: UpdateMockOrderFeedbackInput,
  ): Promise<MockOrderDto> {
    const body = this.requireBody(input);
    const existingOrder = await this.prisma.mockOrder.findUnique({
      where: { id: orderId },
    });

    if (!existingOrder) {
      throw new NotFoundException(`Mock order not found: ${orderId}`);
    }

    const data: Prisma.MockOrderUpdateInput = {};

    if ("operatorNote" in body) {
      data.operatorNote = this.optionalString(body, "operatorNote");
    }
    if ("operatorConclusion" in body) {
      data.operatorConclusion = this.optionalString(body, "operatorConclusion");
    }

    const order = await this.prisma.mockOrder.update({
      where: { id: orderId },
      data,
    });

    return this.toMockOrderDto(order);
  }

  async createProduct(input: CreateProductInput): Promise<AdminProductDto> {
    const body = this.requireBody(input);
    const product = await this.prisma.product.create({
      data: {
        slug: this.requiredString(body, "slug"),
        name: this.requiredString(body, "name"),
        displayNameEn: this.requiredString(body, "displayNameEn"),
        imageUrl: this.requiredString(body, "imageUrl"),
        shortDescription: this.requiredString(body, "shortDescription"),
        recommendationReason: this.requiredString(body, "recommendationReason"),
        displayPricePence: this.optionalInteger(body, "displayPricePence"),
        estimatedCostPence: this.optionalInteger(body, "estimatedCostPence"),
        procurementPlatform: this.optionalString(body, "procurementPlatform"),
        procurementSourceName: this.optionalString(body, "procurementSourceName"),
        procurementUrl: this.optionalString(body, "procurementUrl"),
        supplierMoq: this.optionalString(body, "supplierMoq"),
        supplierShipFrom: this.optionalString(body, "supplierShipFrom"),
        supplierConfidence:
          body.supplierConfidence === undefined
            ? undefined
            : this.parseSupplierConfidence(body.supplierConfidence),
        supplierCheckedAt: this.optionalDate(body.supplierCheckedAt, "supplierCheckedAt"),
        supplierRiskTags: this.encodeStringList(
          this.optionalStringArray(body, "supplierRiskTags"),
        ),
        supplierNotes: this.optionalString(body, "supplierNotes"),
        ukReferencePricePence: this.optionalInteger(body, "ukReferencePricePence"),
        ukReferencePlatform: this.optionalString(body, "ukReferencePlatform"),
        ukReferenceUrl: this.optionalString(body, "ukReferenceUrl"),
        ukReferenceCheckedAt: this.optionalDate(
          body.ukReferenceCheckedAt,
          "ukReferenceCheckedAt",
        ),
        ukReferenceConfidence:
          body.ukReferenceConfidence === undefined
            ? undefined
            : this.parseSupplierConfidence(body.ukReferenceConfidence),
        ukReferenceNotes: this.optionalString(body, "ukReferenceNotes"),
        status: this.parseProductStatus(body.status),
        curationStatus:
          body.curationStatus === undefined ? undefined : this.parseCurationStatus(body.curationStatus),
        curationReason: this.optionalString(body, "curationReason"),
        rejectionReason: this.optionalString(body, "rejectionReason"),
        riskTags: this.encodeStringList(this.optionalStringArray(body, "riskTags")),
        internalConclusion: this.optionalString(body, "internalConclusion"),
        frontendTitle: this.optionalString(body, "frontendTitle"),
        frontendSubtitle: this.optionalString(body, "frontendSubtitle"),
        sceneFitDescription: this.optionalString(body, "sceneFitDescription"),
        problemSolved: this.optionalString(body, "problemSolved"),
        audienceFit: this.optionalString(body, "audienceFit"),
        audienceMisfit: this.optionalString(body, "audienceMisfit"),
        setupRole: this.optionalString(body, "setupRole"),
        detailDescription: this.optionalString(body, "detailDescription"),
        aiProductCopyDraft: this.optionalString(body, "aiProductCopyDraft"),
        aiCurationDraft: this.optionalString(body, "aiCurationDraft"),
        faqDraft: this.optionalString(body, "faqDraft"),
        notes: this.optionalString(body, "notes"),
      },
    });

    return this.toAdminProductDto(product, [], []);
  }

  async listAdminProducts(filters: {
    curationStatus?: string;
    status?: string;
  }): Promise<AdminProductDto[]> {
    const where: Prisma.ProductWhereInput = {};

    if (filters.curationStatus !== undefined) {
      where.curationStatus = this.parseCurationStatus(filters.curationStatus);
    }
    if (filters.status !== undefined) {
      where.status = this.parseProductStatus(filters.status);
    }

    const products = await this.prisma.product.findMany({
      where,
      include: {
        alternativesFrom: {
          include: { alternativeProduct: true },
          orderBy: [{ publicLabel: "asc" }],
        },
      },
      orderBy: [{ status: "asc" }, { displayNameEn: "asc" }],
    });
    const assetsByOwner = await this.getAssetsByOwner([
      { ownerType: "product", ownerIds: products.map((product) => product.id) },
    ]);

    return products.map((product) =>
      this.toAdminProductDto(
        product,
        assetsByOwner.get(this.assetKey("product", product.id)) ?? [],
        product.alternativesFrom,
      ),
    );
  }

  async getAdminProduct(productId: string): Promise<AdminProductDto> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: {
        alternativesFrom: {
          include: { alternativeProduct: true },
          orderBy: [{ publicLabel: "asc" }],
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product not found: ${productId}`);
    }

    const assets = await this.prisma.sandboxAsset.findMany({
      where: {
        ownerType: "product",
        ownerId: product.id,
      },
      orderBy: [{ sortOrder: "asc" }, { url: "asc" }],
    });

    return this.toAdminProductDto(product, assets, product.alternativesFrom);
  }

  async updateProduct(productId: string, input: UpdateProductInput): Promise<AdminProductDto> {
    const body = this.requireBody(input);
    const existingProduct = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      throw new NotFoundException(`Product not found: ${productId}`);
    }

    const data = this.productUpdateData(body);

    await this.prisma.product.update({
      where: { id: productId },
      data,
    });

    return this.getAdminProduct(productId);
  }

  async approveProduct(productId: string): Promise<AdminProductDto> {
    await this.requireProduct(productId);
    await this.prisma.product.update({
      where: { id: productId },
      data: {
        curationStatus: APPROVED_CURATION_STATUS,
        rejectionReason: null,
      },
    });

    return this.getAdminProduct(productId);
  }

  async rejectProduct(productId: string, input: RejectProductInput): Promise<AdminProductDto> {
    const body = this.requireBody(input);
    const rejectionReason = this.requiredString(body, "rejectionReason");
    await this.requireProduct(productId);
    await this.prisma.product.update({
      where: { id: productId },
      data: {
        curationStatus: REJECTED_CURATION_STATUS,
        rejectionReason,
        status: "inactive",
      },
    });

    return this.getAdminProduct(productId);
  }

  async publishProduct(productId: string): Promise<AdminProductDto> {
    const product = await this.requireProduct(productId);

    if (product.curationStatus === REJECTED_CURATION_STATUS) {
      throw new BadRequestException("Rejected products cannot be published.");
    }

    await this.prisma.product.update({
      where: { id: productId },
      data: {
        curationStatus: APPROVED_CURATION_STATUS,
        status: ACTIVE_PRODUCT_STATUS,
      },
    });

    return this.getAdminProduct(productId);
  }

  async createScene(input: CreateSceneInput): Promise<SceneSummaryDto> {
    const body = this.requireBody(input);
    const scene = await this.prisma.scene.create({
      data: {
        slug: this.requiredString(body, "slug"),
        title: this.requiredString(body, "title"),
        description: this.requiredString(body, "description"),
        imageUrl: this.requiredString(body, "imageUrl"),
        status: this.parseSceneStatus(body.status),
        sortOrder: this.optionalInteger(body, "sortOrder") ?? 0,
      },
    });

    return this.toSceneSummaryDto(scene);
  }

  async createHotspot(input: CreateHotspotInput) {
    const body = this.requireBody(input);
    const productIds = this.requiredStringArray(body, "productIds");

    return this.prisma.hotspot.create({
      data: {
        sceneId: this.requiredString(body, "sceneId"),
        title: this.requiredString(body, "title"),
        description: this.requiredString(body, "description"),
        xPercent: this.requiredPercent(body, "xPercent"),
        yPercent: this.requiredPercent(body, "yPercent"),
        sortOrder: this.optionalInteger(body, "sortOrder") ?? 0,
        enabled: this.optionalBoolean(body, "enabled") ?? true,
        products: {
          create: productIds.map((productId) => ({ productId })),
        },
      },
    });
  }

  async createBundle(input: CreateBundleInput): Promise<AdminBundleDto> {
    const body = this.requireBody(input);
    const products = this.requiredBundleProducts(body.products);
    const bundle = await this.prisma.bundle.create({
      data: {
        sceneId: this.requiredString(body, "sceneId"),
        slug: this.requiredString(body, "slug"),
        title: this.requiredString(body, "title"),
        description: this.requiredString(body, "description"),
        tier: body.tier === undefined ? null : this.parseOptionalBundleTier(body.tier),
        sceneTags: this.encodeStringList(this.optionalStringArray(body, "sceneTags")),
        budgetPositioning: this.optionalString(body, "budgetPositioning"),
        audienceFit: this.optionalString(body, "audienceFit"),
        purchaseOrderNote: this.optionalString(body, "purchaseOrderNote"),
        displayCopy: this.optionalString(body, "displayCopy"),
        aiCopyDraft: this.optionalString(body, "aiCopyDraft"),
        sortOrder: this.optionalInteger(body, "sortOrder") ?? 0,
        enabled: this.optionalBoolean(body, "enabled") ?? true,
        products: {
          create: products.map((product) => ({
            productId: product.productId,
            quantity: product.quantity,
            purchaseOrder: product.purchaseOrder,
          })),
        },
      },
      include: {
        products: {
          include: { product: true },
          orderBy: [{ purchaseOrder: "asc" }],
        },
      },
    });

    return this.toAdminBundleDto(bundle, new Map());
  }

  async listAdminBundles(): Promise<AdminBundleDto[]> {
    const bundles = await this.prisma.bundle.findMany({
      include: {
        products: {
          include: { product: true },
          orderBy: [{ purchaseOrder: "asc" }],
        },
      },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });
    const productIds = [
      ...new Set(bundles.flatMap((bundle) => bundle.products.map((link) => link.productId))),
    ];
    const assetsByOwner = await this.getAssetsByOwner([
      { ownerType: "bundle", ownerIds: bundles.map((bundle) => bundle.id) },
      { ownerType: "product", ownerIds: productIds },
    ]);

    return bundles.map((bundle) => this.toAdminBundleDto(bundle, assetsByOwner));
  }

  async updateBundle(bundleId: string, input: UpdateBundleInput): Promise<AdminBundleDto> {
    const body = this.requireBody(input);
    const existingBundle = await this.prisma.bundle.findUnique({
      where: { id: bundleId },
    });

    if (!existingBundle) {
      throw new NotFoundException(`Bundle not found: ${bundleId}`);
    }

    const data = this.bundleUpdateData(body);

    await this.prisma.bundle.update({
      where: { id: bundleId },
      data,
    });

    const bundle = await this.prisma.bundle.findUnique({
      where: { id: bundleId },
      include: {
        products: {
          include: { product: true },
          orderBy: [{ purchaseOrder: "asc" }],
        },
      },
    });

    if (!bundle) {
      throw new NotFoundException(`Bundle not found: ${bundleId}`);
    }

    const productIds = bundle.products.map((link) => link.productId);
    const assetsByOwner = await this.getAssetsByOwner([
      { ownerType: "bundle", ownerIds: [bundle.id] },
      { ownerType: "product", ownerIds: productIds },
    ]);

    return this.toAdminBundleDto(bundle, assetsByOwner);
  }

  async createProductAlternative(
    input: CreateProductAlternativeInput,
  ): Promise<AdminProductAlternativeDto> {
    const body = this.requireBody(input);
    const alternative = await this.prisma.productAlternative.create({
      data: {
        sourceProductId: this.requiredString(body, "sourceProductId"),
        alternativeProductId: this.requiredString(body, "alternativeProductId"),
        reason: this.requiredString(body, "reason"),
        useCase: this.optionalString(body, "useCase"),
        publicLabel: this.requiredString(body, "publicLabel"),
        internalNote: this.optionalString(body, "internalNote"),
      },
      include: { alternativeProduct: true },
    });

    return this.toAdminProductAlternativeDto(alternative);
  }

  async deleteProductAlternative(alternativeId: string): Promise<AdminProductAlternativeDto> {
    const alternative = await this.prisma.productAlternative.findUnique({
      where: { id: alternativeId },
      include: { alternativeProduct: true },
    });

    if (!alternative) {
      throw new NotFoundException(`Product alternative not found: ${alternativeId}`);
    }

    await this.prisma.productAlternative.delete({
      where: { id: alternativeId },
    });

    return this.toAdminProductAlternativeDto(alternative);
  }

  async createAsset(input: CreateAssetInput): Promise<SandboxAssetDto> {
    const body = this.requireBody(input);
    const asset = await this.prisma.sandboxAsset.create({
      data: {
        ownerType: this.parseAssetOwnerType(body.ownerType),
        ownerId: this.requiredString(body, "ownerId"),
        url: this.requiredString(body, "url"),
        usage: this.parseAssetUsage(body.usage),
        notes: this.optionalString(body, "notes"),
        sortOrder: this.optionalInteger(body, "sortOrder") ?? 0,
      },
    });

    return this.toAssetDto(asset);
  }

  async updateAsset(assetId: string, input: UpdateAssetInput): Promise<SandboxAssetDto> {
    const body = this.requireBody(input);
    const existingAsset = await this.prisma.sandboxAsset.findUnique({
      where: { id: assetId },
    });

    if (!existingAsset) {
      throw new NotFoundException(`Asset not found: ${assetId}`);
    }

    const data: Prisma.SandboxAssetUpdateInput = {};

    if ("ownerType" in body) {
      data.ownerType = this.parseAssetOwnerType(body.ownerType);
    }
    if ("ownerId" in body) {
      data.ownerId = this.requiredString(body, "ownerId");
    }
    if ("url" in body) {
      data.url = this.requiredString(body, "url");
    }
    if ("usage" in body) {
      data.usage = this.parseAssetUsage(body.usage);
    }
    if ("notes" in body) {
      data.notes = this.optionalString(body, "notes");
    }
    if ("sortOrder" in body) {
      data.sortOrder = this.optionalInteger(body, "sortOrder") ?? 0;
    }

    const asset = await this.prisma.sandboxAsset.update({
      where: { id: assetId },
      data,
    });

    return this.toAssetDto(asset);
  }

  async deleteAsset(assetId: string): Promise<SandboxAssetDto> {
    const existingAsset = await this.prisma.sandboxAsset.findUnique({
      where: { id: assetId },
    });

    if (!existingAsset) {
      throw new NotFoundException(`Asset not found: ${assetId}`);
    }

    const asset = await this.prisma.sandboxAsset.delete({
      where: { id: assetId },
    });

    return this.toAssetDto(asset);
  }

  async listPromptTemplates(): Promise<PromptTemplateDto[]> {
    const templates = await this.prisma.promptTemplate.findMany({
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    });

    return templates.map((template) => this.toPromptTemplateDto(template));
  }

  async renderPromptTemplate(
    templateId: string,
    input: RenderPromptInput,
  ): Promise<RenderedPromptDto> {
    const body = this.requireBody(input);
    const template = await this.prisma.promptTemplate.findUnique({
      where: { id: templateId },
    });

    if (!template) {
      throw new NotFoundException(`Prompt template not found: ${templateId}`);
    }

    const productId = this.optionalString(body, "productId");
    const bundleId = this.optionalString(body, "bundleId");
    const requiresProduct = this.promptRequiresProduct(template.body) || productId !== null;
    const requiresBundle = this.promptRequiresBundle(template.body) || bundleId !== null;
    const requiresSceneSlug = this.promptRequiresSceneSlug(template.body);
    const product = requiresProduct ? await this.findPromptProduct(productId) : null;
    const bundle = requiresBundle ? await this.findPromptBundle(bundleId) : null;
    const sceneSlug = requiresSceneSlug
      ? await this.resolvePromptSceneSlug({ product, bundle })
      : null;

    return {
      template: this.toPromptTemplateDto(template),
      prompt: this.renderPrompt(template.body, product, bundle, sceneSlug),
    };
  }

  private normalizePurchaseItems(
    input: CreatePurchaseIntentInput,
  ): Array<{ productId: string; quantity: number }> {
    if (!input || typeof input !== "object") {
      throw new BadRequestException("Request body is required.");
    }
    if (!Array.isArray(input.items) || input.items.length === 0) {
      throw new BadRequestException("At least one purchase item is required.");
    }

    return input.items.map((item, index) => {
      if (!item || typeof item !== "object") {
        throw new BadRequestException(`Purchase item ${index + 1} is invalid.`);
      }
      if (typeof item.productId !== "string" || item.productId.trim().length === 0) {
        throw new BadRequestException(`Purchase item ${index + 1} requires a productId.`);
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        throw new BadRequestException(`Purchase item ${index + 1} quantity must be at least 1.`);
      }

      return {
        productId: item.productId,
        quantity: item.quantity,
      };
    });
  }

  private normalizeOptionalStringField(value: unknown, fieldName: string): string | null {
    if (value === undefined || value === null) {
      return null;
    }
    if (typeof value !== "string") {
      throw new BadRequestException(`${fieldName} must be a string when provided.`);
    }

    const trimmedValue = value.trim();

    return trimmedValue.length > 0 ? trimmedValue : null;
  }

  private normalizePreferenceTags(value: unknown): string[] | null {
    if (value === undefined || value === null) {
      return null;
    }
    if (!Array.isArray(value)) {
      throw new BadRequestException("preferenceTags must be an array of strings when provided.");
    }

    return value.map((item, index) => {
      if (typeof item !== "string" || item.trim().length === 0) {
        throw new BadRequestException(
          `preferenceTags item ${index + 1} must be a non-empty string.`,
        );
      }

      return item.trim();
    });
  }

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

    try {
      const parsed = JSON.parse(value) as unknown;
      if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== "string")) {
        throw new Error("Stored value is not an array of strings.");
      }

      return parsed;
    } catch (error) {
      throw new InternalServerErrorException("Stored string list is malformed.", {
        cause: error,
      });
    }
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

  private requireBody(input: unknown): Record<string, unknown> {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      throw new BadRequestException("Request body is required.");
    }

    return input as Record<string, unknown>;
  }

  private requiredString(body: Record<string, unknown>, fieldName: string): string {
    const value = body[fieldName];
    if (typeof value !== "string" || value.trim().length === 0) {
      throw new BadRequestException(`${fieldName} must be a non-empty string.`);
    }

    return value.trim();
  }

  private optionalString(body: Record<string, unknown>, fieldName: string): string | null {
    const value = body[fieldName];
    if (value === undefined || value === null) {
      return null;
    }
    if (typeof value !== "string") {
      throw new BadRequestException(`${fieldName} must be a string when provided.`);
    }

    const trimmedValue = value.trim();

    return trimmedValue.length > 0 ? trimmedValue : null;
  }

  private optionalInteger(body: Record<string, unknown>, fieldName: string): number | null {
    const value = body[fieldName];
    if (value === undefined || value === null) {
      return null;
    }
    if (typeof value !== "number" || !Number.isInteger(value)) {
      throw new BadRequestException(`${fieldName} must be an integer when provided.`);
    }

    return value;
  }

  private optionalBoolean(body: Record<string, unknown>, fieldName: string): boolean | null {
    const value = body[fieldName];
    if (value === undefined || value === null) {
      return null;
    }
    if (typeof value !== "boolean") {
      throw new BadRequestException(`${fieldName} must be a boolean when provided.`);
    }

    return value;
  }

  private requiredPercent(body: Record<string, unknown>, fieldName: string): number {
    const value = body[fieldName];
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
      throw new BadRequestException(`${fieldName} must be a number between 0 and 100.`);
    }

    return value;
  }

  private requiredStringArray(body: Record<string, unknown>, fieldName: string): string[] {
    const value = body[fieldName];
    if (!Array.isArray(value) || value.length === 0) {
      throw new BadRequestException(`${fieldName} must contain at least one item.`);
    }

    return value.map((item, index) => {
      if (typeof item !== "string" || item.trim().length === 0) {
        throw new BadRequestException(`${fieldName} item ${index + 1} must be a non-empty string.`);
      }

      return item.trim();
    });
  }

  private optionalStringArray(
    body: Record<string, unknown>,
    fieldName: string,
  ): string[] | undefined {
    const value = body[fieldName];
    if (value === undefined) {
      return undefined;
    }
    if (!Array.isArray(value)) {
      throw new BadRequestException(`${fieldName} must be an array of strings when provided.`);
    }

    return value.map((item, index) => {
      if (typeof item !== "string" || item.trim().length === 0) {
        throw new BadRequestException(`${fieldName} item ${index + 1} must be a non-empty string.`);
      }

      return item.trim();
    });
  }

  private requiredBundleProducts(value: unknown): BundleProductInput[] {
    if (!Array.isArray(value) || value.length === 0) {
      throw new BadRequestException("products must contain at least one item.");
    }

    return value.map((item, index) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw new BadRequestException(`products item ${index + 1} is invalid.`);
      }

      const product = item as Record<string, unknown>;
      const productId = product.productId;
      const quantity = product.quantity;
      const purchaseOrder = product.purchaseOrder;

      if (typeof productId !== "string" || productId.trim().length === 0) {
        throw new BadRequestException(`products item ${index + 1} requires a productId.`);
      }
      if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) {
        throw new BadRequestException(`products item ${index + 1} quantity must be at least 1.`);
      }
      if (
        purchaseOrder !== undefined &&
        (typeof purchaseOrder !== "number" || !Number.isInteger(purchaseOrder))
      ) {
        throw new BadRequestException(
          `products item ${index + 1} purchaseOrder must be an integer when provided.`,
        );
      }

      return {
        productId: productId.trim(),
        quantity,
        purchaseOrder: purchaseOrder ?? 0,
      };
    });
  }

  private productUpdateData(body: Record<string, unknown>): Prisma.ProductUpdateInput {
    const data: Prisma.ProductUpdateInput = {};

    this.assignRequiredStringUpdate(data, body, "slug");
    this.assignRequiredStringUpdate(data, body, "name");
    this.assignRequiredStringUpdate(data, body, "displayNameEn");
    this.assignRequiredStringUpdate(data, body, "imageUrl");
    this.assignRequiredStringUpdate(data, body, "shortDescription");
    this.assignRequiredStringUpdate(data, body, "recommendationReason");
    this.assignOptionalIntegerUpdate(data, body, "displayPricePence");
    this.assignOptionalIntegerUpdate(data, body, "estimatedCostPence");
    this.assignOptionalStringUpdate(data, body, "procurementPlatform");
    this.assignOptionalStringUpdate(data, body, "procurementSourceName");
    this.assignOptionalStringUpdate(data, body, "procurementUrl");
    this.assignOptionalStringUpdate(data, body, "supplierMoq");
    this.assignOptionalStringUpdate(data, body, "supplierShipFrom");
    if ("supplierConfidence" in body) {
      data.supplierConfidence = this.parseSupplierConfidence(body.supplierConfidence);
    }
    if ("supplierCheckedAt" in body) {
      data.supplierCheckedAt = this.optionalDate(body.supplierCheckedAt, "supplierCheckedAt");
    }
    if ("supplierRiskTags" in body) {
      data.supplierRiskTags = this.encodeStringList(
        this.optionalStringArray(body, "supplierRiskTags"),
      );
    }
    this.assignOptionalStringUpdate(data, body, "supplierNotes");
    this.assignOptionalIntegerUpdate(data, body, "ukReferencePricePence");
    this.assignOptionalStringUpdate(data, body, "ukReferencePlatform");
    this.assignOptionalStringUpdate(data, body, "ukReferenceUrl");
    if ("ukReferenceCheckedAt" in body) {
      data.ukReferenceCheckedAt = this.optionalDate(
        body.ukReferenceCheckedAt,
        "ukReferenceCheckedAt",
      );
    }
    if ("ukReferenceConfidence" in body) {
      data.ukReferenceConfidence = this.parseSupplierConfidence(body.ukReferenceConfidence);
    }
    this.assignOptionalStringUpdate(data, body, "ukReferenceNotes");
    if ("status" in body) {
      data.status = this.parseProductStatus(body.status);
    }
    if ("curationStatus" in body) {
      data.curationStatus = this.parseCurationStatus(body.curationStatus);
    }
    this.assignOptionalStringUpdate(data, body, "curationReason");
    this.assignOptionalStringUpdate(data, body, "rejectionReason");
    if ("riskTags" in body) {
      data.riskTags = this.encodeStringList(this.optionalStringArray(body, "riskTags"));
    }
    this.assignOptionalStringUpdate(data, body, "internalConclusion");
    this.assignOptionalStringUpdate(data, body, "frontendTitle");
    this.assignOptionalStringUpdate(data, body, "frontendSubtitle");
    this.assignOptionalStringUpdate(data, body, "sceneFitDescription");
    this.assignOptionalStringUpdate(data, body, "problemSolved");
    this.assignOptionalStringUpdate(data, body, "audienceFit");
    this.assignOptionalStringUpdate(data, body, "audienceMisfit");
    this.assignOptionalStringUpdate(data, body, "setupRole");
    this.assignOptionalStringUpdate(data, body, "detailDescription");
    this.assignOptionalStringUpdate(data, body, "aiProductCopyDraft");
    this.assignOptionalStringUpdate(data, body, "aiCurationDraft");
    this.assignOptionalStringUpdate(data, body, "faqDraft");
    this.assignOptionalStringUpdate(data, body, "notes");

    return data;
  }

  private bundleUpdateData(body: Record<string, unknown>): Prisma.BundleUpdateInput {
    const data: Prisma.BundleUpdateInput = {};

    this.assignRequiredStringUpdate(data, body, "sceneId");
    this.assignRequiredStringUpdate(data, body, "slug");
    this.assignRequiredStringUpdate(data, body, "title");
    this.assignRequiredStringUpdate(data, body, "description");
    if ("tier" in body) {
      data.tier = this.parseOptionalBundleTier(body.tier);
    }
    if ("sceneTags" in body) {
      data.sceneTags = this.encodeStringList(this.optionalStringArray(body, "sceneTags"));
    }
    this.assignOptionalStringUpdate(data, body, "budgetPositioning");
    this.assignOptionalStringUpdate(data, body, "audienceFit");
    this.assignOptionalStringUpdate(data, body, "purchaseOrderNote");
    this.assignOptionalStringUpdate(data, body, "displayCopy");
    this.assignOptionalStringUpdate(data, body, "aiCopyDraft");
    if ("sortOrder" in body) {
      data.sortOrder = this.optionalInteger(body, "sortOrder") ?? 0;
    }
    if ("enabled" in body) {
      data.enabled = this.optionalBoolean(body, "enabled") ?? true;
    }
    if ("products" in body) {
      const products = this.requiredBundleProducts(body.products);
      data.products = {
        deleteMany: {},
        create: products.map((product) => ({
          productId: product.productId,
          quantity: product.quantity,
          purchaseOrder: product.purchaseOrder,
        })),
      };
    }

    return data;
  }

  private assignRequiredStringUpdate(
    data: Record<string, unknown>,
    body: Record<string, unknown>,
    fieldName: string,
  ): void {
    if (fieldName in body) {
      data[fieldName] = this.requiredString(body, fieldName);
    }
  }

  private assignOptionalStringUpdate(
    data: Record<string, unknown>,
    body: Record<string, unknown>,
    fieldName: string,
  ): void {
    if (fieldName in body) {
      data[fieldName] = this.optionalString(body, fieldName);
    }
  }

  private assignOptionalIntegerUpdate(
    data: Record<string, unknown>,
    body: Record<string, unknown>,
    fieldName: string,
  ): void {
    if (fieldName in body) {
      data[fieldName] = this.optionalInteger(body, fieldName);
    }
  }

  private parseSceneStatus(value: unknown): SceneStatus {
    return this.parseEnum(value, SCENE_STATUSES, "scene status");
  }

  private parseProductStatus(value: unknown): ProductStatus {
    return this.parseEnum(value, PRODUCT_STATUSES, "product status");
  }

  private parseCurationStatus(value: unknown): CurationStatus {
    return this.parseEnum(value, CURATION_STATUSES, "curation status");
  }

  private parseOrderStatus(value: unknown): OrderStatus {
    return this.parseEnum(value, ORDER_STATUSES, "order status");
  }

  private parseBundleTier(value: unknown): BundleTier {
    return this.parseEnum(value, BUNDLE_TIERS, "bundle tier");
  }

  private parseOptionalBundleTier(value: unknown): BundleTier | null {
    if (value === undefined || value === null || value === "") {
      return null;
    }

    return this.parseBundleTier(value);
  }

  private parseSupplierConfidence(value: unknown): SupplierConfidence {
    return this.parseEnum(value, SUPPLIER_CONFIDENCES, "supplier confidence");
  }

  private parseAssetUsage(value: unknown): AssetUsage {
    return this.parseEnum(value, ASSET_USAGES, "asset usage");
  }

  private parseAssetOwnerType(value: unknown): AssetOwnerType {
    return this.parseEnum(value, ASSET_OWNER_TYPES, "asset owner type");
  }

  private parsePromptTemplateType(value: unknown): PromptTemplateType {
    return this.parseEnum(value, PROMPT_TEMPLATE_TYPES, "prompt template type");
  }

  private parseEnum<T extends string>(
    value: unknown,
    allowedValues: readonly T[],
    label: string,
  ): T {
    if (!allowedValues.includes(value as T)) {
      throw new BadRequestException(`Unsupported ${label}: ${String(value)}`);
    }

    return value as T;
  }

  private createOrderNumber(): string {
    return `MO-${Date.now()}-${randomUUID().slice(0, 8)}`;
  }

  private async requireProduct(productId: string): Promise<Product> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException(`Product not found: ${productId}`);
    }

    return product;
  }

  private async getAssetsByOwner(
    owners: Array<{ ownerType: AssetOwnerType; ownerIds: string[] }>,
  ): Promise<Map<string, SandboxAsset[]>> {
    const ownerFilters = owners
      .filter((owner) => owner.ownerIds.length > 0)
      .map((owner) => ({
        ownerType: owner.ownerType,
        ownerId: { in: owner.ownerIds },
      }));

    if (ownerFilters.length === 0) {
      return new Map();
    }

    const assets = await this.prisma.sandboxAsset.findMany({
      where: { OR: ownerFilters },
      orderBy: [{ sortOrder: "asc" }, { url: "asc" }],
    });
    const assetsByOwner = new Map<string, SandboxAsset[]>();

    for (const asset of assets) {
      const key = this.assetKey(this.toAssetOwnerType(asset.ownerType), asset.ownerId);
      const ownerAssets = assetsByOwner.get(key) ?? [];
      ownerAssets.push(asset);
      assetsByOwner.set(key, ownerAssets);
    }

    return assetsByOwner;
  }

  private assetKey(ownerType: AssetOwnerType, ownerId: string): string {
    return `${ownerType}:${ownerId}`;
  }

  private toSceneSummaryDto(scene: {
    id: string;
    slug: string;
    title: string;
    description: string;
    imageUrl: string;
    status: string;
    sortOrder: number;
  }): SceneSummaryDto {
    return {
      id: scene.id,
      slug: scene.slug,
      title: scene.title,
      description: scene.description,
      imageUrl: scene.imageUrl,
      status: this.toSceneStatus(scene.status),
      sortOrder: scene.sortOrder,
    };
  }

  private toPublicProductDto(
    product: Product,
    assets: SandboxAsset[] = [],
    alternatives: ProductAlternativeWithProduct[] = [],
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
      assets: this.toAssetDtos(assets),
      alternatives: alternatives.map((alternative) =>
        this.toPublicProductAlternativeDto(alternative),
      ),
    };
  }

  private toAdminProductDto(
    product: Product,
    assets: SandboxAsset[] = [],
    alternatives: ProductAlternativeWithProduct[] = [],
  ): AdminProductDto {
    return {
      ...this.toPublicProductDto(product, assets, []),
      alternatives: alternatives.map((alternative) =>
        this.toAdminProductAlternativeDto(alternative),
      ),
      estimatedCostPence: product.estimatedCostPence,
      procurementPlatform: product.procurementPlatform,
      procurementSourceName: product.procurementSourceName,
      procurementUrl: product.procurementUrl,
      supplierMoq: product.supplierMoq,
      supplierShipFrom: product.supplierShipFrom,
      supplierConfidence: this.toSupplierConfidence(product.supplierConfidence),
      supplierCheckedAt: product.supplierCheckedAt?.toISOString() ?? null,
      supplierRiskTags: this.parseStringList(product.supplierRiskTags),
      supplierNotes: product.supplierNotes,
      ukReferencePricePence: product.ukReferencePricePence,
      ukReferencePlatform: product.ukReferencePlatform,
      ukReferenceUrl: product.ukReferenceUrl,
      ukReferenceCheckedAt: product.ukReferenceCheckedAt?.toISOString() ?? null,
      ukReferenceConfidence: this.toSupplierConfidence(product.ukReferenceConfidence),
      ukReferenceNotes: product.ukReferenceNotes,
      curationReason: product.curationReason,
      rejectionReason: product.rejectionReason,
      riskTags: this.parseStringList(product.riskTags),
      internalConclusion: product.internalConclusion,
      aiProductCopyDraft: product.aiProductCopyDraft,
      aiCurationDraft: product.aiCurationDraft,
      faqDraft: product.faqDraft,
      notes: product.notes,
    };
  }

  private toPublicProductAlternativeDto(
    alternative: ProductAlternativeWithProduct,
  ): ProductAlternativeDto {
    return {
      id: alternative.id,
      sourceProductId: alternative.sourceProductId,
      alternativeProductId: alternative.alternativeProductId,
      reason: alternative.reason,
      useCase: alternative.useCase,
      publicLabel: alternative.publicLabel,
      alternativeProduct: this.toPublicProductDto(alternative.alternativeProduct, [], []),
    };
  }

  private toAdminProductAlternativeDto(
    alternative: ProductAlternativeWithProduct,
  ): AdminProductAlternativeDto {
    return {
      ...this.toPublicProductAlternativeDto(alternative),
      internalNote: alternative.internalNote,
    };
  }

  private toBundleDto(
    bundle: BundleWithProducts,
    assetsByOwner: Map<string, SandboxAsset[]>,
    options: { publicOnly: boolean },
  ): BundleDto {
    return {
      id: bundle.id,
      slug: bundle.slug,
      title: bundle.title,
      description: bundle.description,
      tier: this.toOptionalBundleTier(bundle.tier),
      sceneTags: this.parseStringList(bundle.sceneTags),
      budgetPositioning: bundle.budgetPositioning,
      audienceFit: bundle.audienceFit,
      purchaseOrderNote: bundle.purchaseOrderNote,
      displayCopy: bundle.displayCopy,
      products: bundle.products
        .filter(
          (link) =>
            !options.publicOnly ||
            (link.product.curationStatus === APPROVED_CURATION_STATUS &&
              link.product.status === ACTIVE_PRODUCT_STATUS),
        )
        .map((link) => ({
          ...this.toPublicProductDto(
            link.product,
            assetsByOwner.get(this.assetKey("product", link.product.id)) ?? [],
            [],
          ),
          productId: link.productId,
          quantity: link.quantity,
          purchaseOrder: link.purchaseOrder,
        })),
      assets: this.toAssetDtos(assetsByOwner.get(this.assetKey("bundle", bundle.id)) ?? []),
      sortOrder: bundle.sortOrder,
      enabled: bundle.enabled,
    };
  }

  private toAdminBundleDto(
    bundle: BundleWithProducts,
    assetsByOwner: Map<string, SandboxAsset[]>,
  ): AdminBundleDto {
    return {
      ...this.toBundleDto(bundle, assetsByOwner, { publicOnly: false }),
      aiCopyDraft: bundle.aiCopyDraft,
    };
  }

  private toAssetDtos(assets: SandboxAsset[]): SandboxAssetDto[] {
    return assets.map((asset) => this.toAssetDto(asset));
  }

  private toAssetDto(asset: SandboxAsset): SandboxAssetDto {
    return {
      id: asset.id,
      ownerType: this.toAssetOwnerType(asset.ownerType),
      ownerId: asset.ownerId,
      url: asset.url,
      usage: this.toAssetUsage(asset.usage),
      notes: asset.notes,
      sortOrder: asset.sortOrder,
    };
  }

  private toPromptTemplateDto(template: PromptTemplate): PromptTemplateDto {
    return {
      id: template.id,
      slug: template.slug,
      title: template.title,
      templateType: this.toPromptTemplateType(template.templateType),
      body: template.body,
      sortOrder: template.sortOrder,
      enabled: template.enabled,
    };
  }

  private toMockOrderDto(order: MockOrder): MockOrderDto {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: this.toOrderStatus(order.status),
      items: this.parseOrderItemSnapshots(order.itemsSnapshot),
      totalPricePence: order.totalPricePence,
      contactName: order.contactName,
      contactEmail: order.contactEmail,
      userNote: order.userNote,
      budgetRange: order.budgetRange,
      useCase: order.useCase,
      preferenceTags: this.parseStringList(order.preferenceTags),
      internalNote: order.internalNote,
      operatorNote: order.operatorNote,
      operatorConclusion: order.operatorConclusion,
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
    };
  }

  private parseOrderItemSnapshots(itemsSnapshot: string): MockOrderItemSnapshot[] {
    try {
      const parsed: unknown = JSON.parse(itemsSnapshot);

      if (!Array.isArray(parsed)) {
        throw new Error("itemsSnapshot is not an array.");
      }

      return parsed.map((item, index) => {
        if (!this.isMockOrderItemSnapshot(item)) {
          throw new Error(`itemsSnapshot item ${index + 1} is invalid.`);
        }

        return item;
      });
    } catch (error) {
      throw new InternalServerErrorException("Mock order item snapshot is malformed.", {
        cause: error,
      });
    }
  }

  private isMockOrderItemSnapshot(value: unknown): value is MockOrderItemSnapshot {
    if (!value || typeof value !== "object") {
      return false;
    }

    const item = value as Record<string, unknown>;
    const quantity = item.quantity;

    return (
      typeof item.productId === "string" &&
      typeof item.slug === "string" &&
      typeof item.displayNameEn === "string" &&
      typeof item.imageUrl === "string" &&
      typeof item.displayPricePence === "number" &&
      typeof quantity === "number" &&
      Number.isInteger(quantity) &&
      quantity >= 1 &&
      typeof item.recommendationReason === "string" &&
      (item.setupRole === null || typeof item.setupRole === "string")
    );
  }

  private promptRequiresProduct(prompt: string): boolean {
    return prompt.includes("{{product.") || prompt.includes("{{displayNameEn}}");
  }

  private promptRequiresBundle(prompt: string): boolean {
    return prompt.includes("{{bundle.") || prompt.includes("{{bundleTitle}}");
  }

  private promptRequiresSceneSlug(prompt: string): boolean {
    return prompt.includes("{{sceneSlug}}");
  }

  private async findPromptProduct(productId: string | null): Promise<Product> {
    if (!productId) {
      throw new NotFoundException("Prompt rendering requires a productId.");
    }

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException(`Product not found: ${productId}`);
    }

    return product;
  }

  private async findPromptBundle(bundleId: string | null): Promise<PromptBundle> {
    if (!bundleId) {
      throw new NotFoundException("Prompt rendering requires a bundleId.");
    }

    const bundle = await this.prisma.bundle.findUnique({
      where: { id: bundleId },
      include: { scene: { select: { slug: true } } },
    });

    if (!bundle) {
      throw new NotFoundException(`Bundle not found: ${bundleId}`);
    }

    return bundle;
  }

  private async resolvePromptSceneSlug({
    product,
    bundle,
  }: {
    product: Product | null;
    bundle: PromptBundle | null;
  }): Promise<string> {
    if (bundle) {
      return bundle.scene.slug;
    }

    if (product) {
      const hotspotLink = await this.prisma.hotspotProduct.findFirst({
        where: {
          productId: product.id,
          hotspot: {
            scene: { status: ACTIVE_SCENE_STATUS },
          },
        },
        include: {
          hotspot: {
            include: {
              scene: true,
            },
          },
        },
      });

      if (hotspotLink) {
        return hotspotLink.hotspot.scene.slug;
      }

      const bundleLink = await this.prisma.bundleProduct.findFirst({
        where: {
          productId: product.id,
          bundle: {
            enabled: true,
            scene: { status: ACTIVE_SCENE_STATUS },
          },
        },
        include: {
          bundle: {
            include: {
              scene: true,
            },
          },
        },
      });

      if (bundleLink) {
        return bundleLink.bundle.scene.slug;
      }
    }

    return "programmer-remote-desk";
  }

  private renderPrompt(
    prompt: string,
    product: Product | null,
    bundle: PromptBundle | null,
    sceneSlug: string | null,
  ): string {
    const replacements: Record<string, string> = {};

    if (product) {
      replacements["{{product.displayNameEn}}"] = product.displayNameEn;
      replacements["{{product.sceneFitDescription}}"] = product.sceneFitDescription ?? "";
      replacements["{{product.displayPricePence}}"] = String(product.displayPricePence ?? "");
      replacements["{{product.ukReferencePricePence}}"] = String(
        product.ukReferencePricePence ?? "",
      );
      replacements["{{displayNameEn}}"] = product.displayNameEn;
    }
    if (bundle) {
      replacements["{{bundle.title}}"] = bundle.title;
      replacements["{{bundle.tier}}"] = bundle.tier ?? "";
      replacements["{{bundle.displayCopy}}"] = bundle.displayCopy ?? "";
      replacements["{{bundleTitle}}"] = bundle.title;
    }
    if (sceneSlug) {
      replacements["{{sceneSlug}}"] = sceneSlug;
    }

    return Object.entries(replacements).reduce(
      (renderedPrompt, [token, value]) => renderedPrompt.replaceAll(token, value),
      prompt,
    );
  }

  private toSceneStatus(status: string): SceneStatus {
    if (!SCENE_STATUSES.includes(status as SceneStatus)) {
      throw new InternalServerErrorException(`Unsupported scene status in database: ${status}`);
    }

    return status as SceneStatus;
  }

  private toProductStatus(status: string): ProductStatus {
    if (!PRODUCT_STATUSES.includes(status as ProductStatus)) {
      throw new InternalServerErrorException(`Unsupported product status in database: ${status}`);
    }

    return status as ProductStatus;
  }

  private toCurationStatus(status: string): CurationStatus {
    if (!CURATION_STATUSES.includes(status as CurationStatus)) {
      throw new InternalServerErrorException(
        `Unsupported curation status in database: ${status}`,
      );
    }

    return status as CurationStatus;
  }

  private toOrderStatus(status: string): OrderStatus {
    if (!ORDER_STATUSES.includes(status as OrderStatus)) {
      throw new InternalServerErrorException(`Unsupported order status in database: ${status}`);
    }

    return status as OrderStatus;
  }

  private toOptionalBundleTier(tier: string | null): BundleTier | null {
    if (tier === null) {
      return null;
    }
    if (!BUNDLE_TIERS.includes(tier as BundleTier)) {
      throw new InternalServerErrorException(`Unsupported bundle tier in database: ${tier}`);
    }

    return tier as BundleTier;
  }

  private toSupplierConfidence(confidence: string): SupplierConfidence {
    if (!SUPPLIER_CONFIDENCES.includes(confidence as SupplierConfidence)) {
      throw new InternalServerErrorException(
        `Unsupported supplier confidence in database: ${confidence}`,
      );
    }

    return confidence as SupplierConfidence;
  }

  private toAssetUsage(usage: string): AssetUsage {
    const normalizedUsage = LEGACY_ASSET_USAGE_MAP[usage] ?? usage;
    if (!ASSET_USAGES.includes(normalizedUsage as AssetUsage)) {
      throw new InternalServerErrorException(`Unsupported asset usage in database: ${usage}`);
    }

    return normalizedUsage as AssetUsage;
  }

  private toAssetOwnerType(ownerType: string): AssetOwnerType {
    if (!ASSET_OWNER_TYPES.includes(ownerType as AssetOwnerType)) {
      throw new InternalServerErrorException(
        `Unsupported asset owner type in database: ${ownerType}`,
      );
    }

    return ownerType as AssetOwnerType;
  }

  private toPromptTemplateType(templateType: string): PromptTemplateType {
    const normalizedType = LEGACY_PROMPT_TEMPLATE_TYPE_MAP[templateType] ?? templateType;
    if (!PROMPT_TEMPLATE_TYPES.includes(normalizedType as PromptTemplateType)) {
      throw new InternalServerErrorException(
        `Unsupported prompt template type in database: ${templateType}`,
      );
    }

    return normalizedType as PromptTemplateType;
  }
}
