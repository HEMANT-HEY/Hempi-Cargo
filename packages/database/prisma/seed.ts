import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ShipConnect PostgreSQL database...");

  // 1. Subscription Plans
  await prisma.subscriptionPlan.upsert({
    where: { code: "BASIC" },
    update: {},
    create: {
      code: "BASIC",
      name: "Basic",
      monthlyPrice: 1499,
      shipmentLimit: 10,
      features: [
        "10 shipments/month",
        "Standard dashboard",
        "Basic tracking",
        "GST invoice downloads",
      ],
    },
  });

  await prisma.subscriptionPlan.upsert({
    where: { code: "PROFESSIONAL" },
    update: {},
    create: {
      code: "PROFESSIONAL",
      name: "Professional",
      monthlyPrice: 4999,
      shipmentLimit: 200,
      features: [
        "200 shipments/month",
        "Bulk shipment upload",
        "Advanced reports",
        "Priority support",
      ],
    },
  });

  await prisma.subscriptionPlan.upsert({
    where: { code: "ENTERPRISE" },
    update: {},
    create: {
      code: "ENTERPRISE",
      name: "Enterprise",
      monthlyPrice: 14999,
      shipmentLimit: null,
      features: [
        "Custom shipment limits",
        "Dedicated account manager",
        "Negotiated shipping rates",
        "Business contracts",
        "Advanced analytics",
      ],
    },
  });

  console.log("Seed completed.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
