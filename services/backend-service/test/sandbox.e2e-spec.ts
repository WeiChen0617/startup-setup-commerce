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
});
