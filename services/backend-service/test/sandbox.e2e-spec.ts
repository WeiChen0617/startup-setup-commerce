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
    expect(orderResponse.body.orderNumber).toMatch(/^MO-\d+-[0-9a-f]{8}$/);
    expect(orderResponse.body.items[0]).toMatchObject({
      productId,
      quantity: 1,
    });
    expect(orderResponse.body.totalPricePence).toBeGreaterThan(0);
  });

  it("rejects malformed optional contact fields", async () => {
    const sceneResponse = await request(app.getHttpServer())
      .get("/public/scenes/programmer-remote-desk")
      .expect(200);
    const productId = sceneResponse.body.hotspots[0].products[0].id;

    const response = await request(app.getHttpServer())
      .post("/public/purchase-intents")
      .send({
        contactName: { bad: true },
        items: [{ productId, quantity: 1 }],
      })
      .expect(400);

    expect(response.body.message).toContain("contactName must be a string when provided.");
  });

  it("updates a mock order status from the admin API", async () => {
    const sceneResponse = await request(app.getHttpServer())
      .get("/public/scenes/programmer-remote-desk")
      .expect(200);
    const productId = sceneResponse.body.hotspots[0].products[0].id;

    const orderResponse = await request(app.getHttpServer())
      .post("/public/purchase-intents")
      .send({
        contactName: "Admin Status Tester",
        contactEmail: "admin-status@example.com",
        userNote: "Create an order for the admin status update test",
        items: [{ productId, quantity: 1 }],
      })
      .expect(201);
    const orderId = orderResponse.body.id;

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
    const productResponse = await request(app.getHttpServer())
      .get("/public/scenes/programmer-remote-desk")
      .expect(200);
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

  it("filters public scene products to approved active products", async () => {
    const response = await request(app.getHttpServer())
      .get("/public/scenes/programmer-remote-desk")
      .expect(200);

    const products = response.body.hotspots.flatMap(
      (hotspot: { products: unknown[] }) => hotspot.products,
    );

    expect(products.length).toBeGreaterThan(0);
    for (const product of products as Array<Record<string, unknown>>) {
      expect(product.curationStatus).toBe("approved");
      expect(product.status).toBe("active");
      expect(product).not.toHaveProperty("procurementUrl");
      expect(product).not.toHaveProperty("estimatedCostPence");
      expect(product).not.toHaveProperty("ukReferencePricePence");
      expect(product).not.toHaveProperty("supplierRiskTags");
    }
  });

  it("returns public product details with assets, alternatives, and bundle membership", async () => {
    const response = await request(app.getHttpServer())
      .get("/public/products/compact-mechanical-keyboard")
      .expect(200);

    expect(response.body).toMatchObject({
      slug: "compact-mechanical-keyboard",
      curationStatus: "approved",
      status: "active",
    });
    expect(response.body.assets.length).toBeGreaterThanOrEqual(1);
    expect(response.body.alternatives.length).toBeGreaterThanOrEqual(1);
    expect(response.body.bundles.length).toBeGreaterThanOrEqual(1);
    expect(response.body).not.toHaveProperty("estimatedCostPence");
    expect(response.body).not.toHaveProperty("procurementUrl");
    expect(response.body).not.toHaveProperty("supplierRiskTags");
    expect(response.body).not.toHaveProperty("ukReferencePricePence");
    expect(response.body).not.toHaveProperty("internalConclusion");
    expect(response.body).not.toHaveProperty("aiProductCopyDraft");
  });

  it("lists admin products with curation fields and supplier judgment fields", async () => {
    const response = await request(app.getHttpServer()).get("/admin/products").expect(200);

    expect(response.body.length).toBeGreaterThanOrEqual(10);
    expect(response.body[0]).toHaveProperty("curationStatus");
    expect(response.body[0]).toHaveProperty("supplierConfidence");
    expect(response.body[0]).toHaveProperty("ukReferencePlatform");
  });

  it("approves, rejects, and publishes products with explicit rules", async () => {
    const createResponse = await request(app.getHttpServer())
      .post("/admin/products")
      .send({
        slug: "test-candidate-laptop-stand",
        name: "笔记本支架",
        displayNameEn: "Test Candidate Laptop Stand",
        imageUrl: "https://example.com/laptop-stand.jpg",
        shortDescription: "Raises a laptop for better posture.",
        recommendationReason: "Useful for small developer desks.",
        displayPricePence: 2199,
        estimatedCostPence: 700,
        status: "draft",
        curationStatus: "candidate",
      })
      .expect(201);

    const productId = createResponse.body.id;

    await request(app.getHttpServer())
      .post(`/admin/products/${productId}/reject`)
      .send({ rejectionReason: "Supplier link is too weak for this test item." })
      .expect(200);

    await request(app.getHttpServer()).post(`/admin/products/${productId}/publish`).expect(400);

    await request(app.getHttpServer()).post(`/admin/products/${productId}/approve`).expect(200);

    const publishResponse = await request(app.getHttpServer())
      .post(`/admin/products/${productId}/publish`)
      .expect(200);

    expect(publishResponse.body).toMatchObject({
      id: productId,
      curationStatus: "approved",
      status: "active",
    });
  });

  it("updates a tiered bundle with tags and purchase order", async () => {
    const productsResponse = await request(app.getHttpServer()).get("/admin/products").expect(200);
    const productId = productsResponse.body.find(
      (product: { curationStatus: string; status: string }) =>
        product.curationStatus === "approved" && product.status === "active",
    ).id;

    const bundlesResponse = await request(app.getHttpServer()).get("/admin/bundles").expect(200);
    const starterBundle = bundlesResponse.body.find(
      (bundle: { tier: string }) => bundle.tier === "starter",
    );

    const updateResponse = await request(app.getHttpServer())
      .patch(`/admin/bundles/${starterBundle.id}`)
      .send({
        sceneTags: ["coding focus", "small room friendly"],
        products: [{ productId, quantity: 1, purchaseOrder: 1 }],
        displayCopy: "A low-friction starting setup for remote coding.",
      })
      .expect(200);

    expect(updateResponse.body.sceneTags).toContain("coding focus");
    expect(updateResponse.body.products[0]).toMatchObject({ productId, purchaseOrder: 1 });
    expect(updateResponse.body.displayCopy).toBe("A low-friction starting setup for remote coding.");
  });

  it("creates product alternatives and lightweight assets", async () => {
    const productsResponse = await request(app.getHttpServer()).get("/admin/products").expect(200);
    const approvedProducts = productsResponse.body.filter(
      (product: { curationStatus: string; status: string }) =>
        product.curationStatus === "approved" && product.status === "active",
    );

    const alternativeResponse = await request(app.getHttpServer())
      .post("/admin/product-alternatives")
      .send({
        sourceProductId: approvedProducts[0].id,
        alternativeProductId: approvedProducts[1].id,
        reason: "Both solve the same compact-desk problem.",
        useCase: "small room",
        publicLabel: "Also fits this setup",
        internalNote: "Use when the hero item is unavailable.",
      })
      .expect(201);

    expect(alternativeResponse.body.publicLabel).toBe("Also fits this setup");

    const assetResponse = await request(app.getHttpServer())
      .post("/admin/assets")
      .send({
        ownerType: "product",
        ownerId: approvedProducts[0].id,
        url: "https://example.com/product-detail.jpg",
        usage: "detail_image",
        notes: "Detail image for product page.",
        sortOrder: 2,
      })
      .expect(201);

    expect(assetResponse.body).toMatchObject({
      ownerType: "product",
      usage: "detail_image",
    });
  });

  it("renders prompt templates and stores purchase-intent feedback fields", async () => {
    const templatesResponse = await request(app.getHttpServer())
      .get("/admin/prompt-templates")
      .expect(200);
    const productTemplate = templatesResponse.body.find(
      (template: { templateType: string }) => template.templateType === "product_copy",
    );

    const productsResponse = await request(app.getHttpServer()).get("/admin/products").expect(200);
    const productId = productsResponse.body[0].id;

    const promptResponse = await request(app.getHttpServer())
      .post(`/admin/prompt-templates/${productTemplate.id}/render`)
      .send({ productId })
      .expect(200);

    expect(promptResponse.body.prompt).toContain(productsResponse.body[0].displayNameEn);

    const orderResponse = await request(app.getHttpServer())
      .post("/public/purchase-intents")
      .send({
        budgetRange: "under-100",
        useCase: "remote work",
        preferenceTags: ["small room", "quiet typing"],
        items: [{ productId, quantity: 1 }],
      })
      .expect(201);

    expect(orderResponse.body).toMatchObject({
      budgetRange: "under-100",
      useCase: "remote work",
    });
    expect(orderResponse.body.preferenceTags).toContain("small room");

    const feedbackResponse = await request(app.getHttpServer())
      .patch(`/admin/mock-orders/${orderResponse.body.id}/operator-feedback`)
      .send({
        operatorNote: "This lead is useful for Starter bundle tuning.",
        operatorConclusion: "Prioritize quiet keyboard alternatives.",
      })
      .expect(200);

    expect(feedbackResponse.body.operatorConclusion).toBe(
      "Prioritize quiet keyboard alternatives.",
    );
  });
});
