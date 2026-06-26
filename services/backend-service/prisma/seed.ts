import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.mockOrder.deleteMany();
  await prisma.bundleProduct.deleteMany();
  await prisma.hotspotProduct.deleteMany();
  await prisma.bundle.deleteMany();
  await prisma.hotspot.deleteMany();
  await prisma.product.deleteMany();
  await prisma.scene.deleteMany();

  const keyboard = await prisma.product.create({
    data: {
      slug: "compact-mechanical-keyboard",
      name: "紧凑机械键盘",
      displayNameEn: "Compact Mechanical Keyboard",
      imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3",
      shortDescription: "Small-footprint keyboard for compact desks.",
      recommendationReason: "Creates the strongest perceived upgrade for a programmer desk.",
      displayPricePence: 4999,
      estimatedCostPence: 1800,
      procurementPlatform: "1688",
      procurementSourceName: "Example 1688 keyboard supplier",
      procurementUrl: "https://example.com/procurement/keyboard",
      ukReferencePricePence: 7999,
      status: "active",
      notes: "Seed item for business sandbox.",
    },
  });

  const laptopStand = await prisma.product.create({
    data: {
      slug: "aluminium-laptop-stand",
      name: "铝合金笔记本支架",
      displayNameEn: "Aluminium Laptop Stand",
      imageUrl: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46",
      shortDescription: "Raises laptop screen height for long coding sessions.",
      recommendationReason: "Improves posture without changing the whole desk.",
      displayPricePence: 2499,
      estimatedCostPence: 900,
      procurementPlatform: "Joybuy",
      procurementSourceName: "Example Joybuy listing",
      procurementUrl: "https://example.com/procurement/stand",
      ukReferencePricePence: 3499,
      status: "active",
      notes: "Low-risk desk accessory.",
    },
  });

  const cableTray = await prisma.product.create({
    data: {
      slug: "under-desk-cable-tray",
      name: "桌下理线架",
      displayNameEn: "Under-Desk Cable Tray",
      imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
      shortDescription: "Keeps cables off the visible desk surface.",
      recommendationReason: "Makes the whole setup look calmer in photos and daily use.",
      displayPricePence: 1999,
      estimatedCostPence: 700,
      procurementPlatform: "1688",
      procurementSourceName: "Example cable management supplier",
      procurementUrl: "https://example.com/procurement/cable-tray",
      ukReferencePricePence: 2999,
      status: "active",
      notes: "Good supporting product for bundles.",
    },
  });

  const monitorLight = await prisma.product.create({
    data: {
      slug: "monitor-light-bar",
      name: "显示器挂灯",
      displayNameEn: "Monitor Light Bar",
      imageUrl: "https://images.unsplash.com/photo-1497366754035-f200968a6e72",
      shortDescription: "Adds focused desk lighting without taking desk space.",
      recommendationReason: "Useful for evening work, but price needs supplier confirmation.",
      displayPricePence: null,
      estimatedCostPence: null,
      procurementPlatform: null,
      procurementSourceName: null,
      procurementUrl: null,
      ukReferencePricePence: 3999,
      status: "missing_price",
      notes: "Demonstrates price pending behavior.",
    },
  });

  const scene = await prisma.scene.create({
    data: {
      slug: "programmer-remote-desk",
      title: "Programmer Remote Work Desk",
      description: "A compact desk setup for London renters and remote developers.",
      imageUrl: "https://images.unsplash.com/photo-1497366811353-6870744d04b2",
      status: "active",
      sortOrder: 1,
    },
  });

  const keyboardHotspot = await prisma.hotspot.create({
    data: {
      sceneId: scene.id,
      title: "Keyboard zone",
      description: "The tactile anchor of the setup.",
      xPercent: 48,
      yPercent: 72,
      sortOrder: 1,
      products: { create: [{ productId: keyboard.id }] },
    },
  });

  await prisma.hotspot.create({
    data: {
      sceneId: scene.id,
      title: "Laptop stand zone",
      description: "Improves eye-line and posture.",
      xPercent: 35,
      yPercent: 44,
      sortOrder: 2,
      products: { create: [{ productId: laptopStand.id }] },
    },
  });

  await prisma.hotspot.create({
    data: {
      sceneId: scene.id,
      title: "Cable management zone",
      description: "Turns a messy desk into a calmer setup.",
      xPercent: 61,
      yPercent: 84,
      sortOrder: 3,
      products: { create: [{ productId: cableTray.id }, { productId: monitorLight.id }] },
    },
  });

  await prisma.bundle.create({
    data: {
      sceneId: scene.id,
      slug: "clean-coding-desk-starter",
      title: "Clean Coding Desk Starter",
      description: "A light bundle that improves typing, posture, and cable visibility.",
      sortOrder: 1,
      products: {
        create: [
          { productId: keyboard.id, quantity: 1 },
          { productId: laptopStand.id, quantity: 1 },
          { productId: cableTray.id, quantity: 1 },
        ],
      },
    },
  });

  console.log(`Seeded scene ${scene.slug} with hotspot ${keyboardHotspot.title}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
