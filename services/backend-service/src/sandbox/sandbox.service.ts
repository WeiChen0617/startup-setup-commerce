import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { MockOrder, Product } from "@prisma/client";
import { randomUUID } from "node:crypto";
import {
  CreatePurchaseIntentInput,
  MockOrderDto,
  MockOrderItemSnapshot,
  ORDER_STATUSES,
  OrderStatus,
  PRODUCT_STATUSES,
  ProductDto,
  ProductStatus,
  SCENE_STATUSES,
  SceneDetailDto,
  SceneStatus,
  SceneSummaryDto,
  UpdateMockOrderStatusInput,
} from "@startup-setup-commerce/sandbox-contract";
import { PrismaService } from "../prisma/prisma.service";

const ACTIVE_SCENE_STATUS: SceneStatus = "active";
const ACTIVE_PRODUCT_STATUS: ProductStatus = "active";
const SUBMITTED_ORDER_STATUS: OrderStatus = "submitted";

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
              include: {
                product: true,
              },
            },
          },
          orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
        },
      },
    });

    if (!scene) {
      throw new NotFoundException(`Active scene not found: ${slug}`);
    }

    return {
      ...this.toSceneSummaryDto(scene),
      hotspots: scene.hotspots.map((hotspot) => ({
        id: hotspot.id,
        title: hotspot.title,
        description: hotspot.description,
        xPercent: hotspot.xPercent,
        yPercent: hotspot.yPercent,
        products: hotspot.products.map((link) => this.toProductDto(link.product)),
        sortOrder: hotspot.sortOrder,
        enabled: hotspot.enabled,
      })),
      bundles: scene.bundles.map((bundle) => ({
        id: bundle.id,
        slug: bundle.slug,
        title: bundle.title,
        description: bundle.description,
        products: bundle.products.map((link) => ({
          ...this.toProductDto(link.product),
          quantity: link.quantity,
        })),
        sortOrder: bundle.sortOrder,
        enabled: bundle.enabled,
      })),
    };
  }

  async createPurchaseIntent(input: CreatePurchaseIntentInput): Promise<MockOrderDto> {
    const items = this.normalizePurchaseItems(input);
    const contactName = this.normalizeOptionalStringField(input.contactName, "contactName");
    const contactEmail = this.normalizeOptionalStringField(input.contactEmail, "contactEmail");
    const userNote = this.normalizeOptionalStringField(input.userNote, "userNote");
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
        procurementPlatform: product.procurementPlatform,
        procurementSourceName: product.procurementSourceName,
        procurementUrl: product.procurementUrl,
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
    if (!input || typeof input !== "object") {
      throw new BadRequestException("Request body is required.");
    }
    if (!ORDER_STATUSES.includes(input.status)) {
      throw new BadRequestException(`Unsupported order status: ${String(input.status)}`);
    }
    if (input.internalNote !== undefined && typeof input.internalNote !== "string") {
      throw new BadRequestException("internalNote must be a string when provided.");
    }

    const existingOrder = await this.prisma.mockOrder.findUnique({
      where: { id: orderId },
    });

    if (!existingOrder) {
      throw new NotFoundException(`Mock order not found: ${orderId}`);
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

  private createOrderNumber(): string {
    return `MO-${Date.now()}-${randomUUID().slice(0, 8)}`;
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

  private toProductDto(product: Product): ProductDto {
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
      status: this.toProductStatus(product.status),
      notes: product.notes,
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
      internalNote: order.internalNote,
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
      (item.procurementPlatform === null || typeof item.procurementPlatform === "string") &&
      (item.procurementSourceName === null ||
        typeof item.procurementSourceName === "string") &&
      (item.procurementUrl === null || typeof item.procurementUrl === "string")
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

  private toOrderStatus(status: string): OrderStatus {
    if (!ORDER_STATUSES.includes(status as OrderStatus)) {
      throw new InternalServerErrorException(`Unsupported order status in database: ${status}`);
    }

    return status as OrderStatus;
  }
}
