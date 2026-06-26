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
});
