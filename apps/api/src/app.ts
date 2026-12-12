import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { authRouter } from "./modules/auth/auth.routes";
import { shipmentsRouter } from "./modules/shipments/shipments.routes";
import { couriersRouter } from "./modules/couriers/couriers.routes";
import { transportRouter } from "./modules/transport/transport.routes";
import { billingRouter } from "./modules/billing/billing.routes";
import { adminRouter } from "./modules/admin/admin.routes";
import { checkDatabaseHealth } from "./store/prismaBridge";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "4mb" }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 500,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get("/health", async (_req, res) => {
    const db = await checkDatabaseHealth();
    res.json({
      status: "ok",
      service: "shipconnect-api",
      version: "1.0.0",
      database: db,
    });
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/shipments", shipmentsRouter);
  app.use("/api/v1/couriers", couriersRouter);
  app.use("/api/v1/transport", transportRouter);
  app.use("/api/v1/billing", billingRouter);
  app.use("/api/v1/admin", adminRouter);

  return app;
}
