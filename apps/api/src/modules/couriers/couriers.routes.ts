import { Router } from "express";
import { z } from "zod";
import {
  AuthenticatedRequest,
  authenticateJwt,
  requireRole,
  validateBody,
} from "../../middleware/auth";
import { platformStore } from "../../store/platformStore";

export const couriersRouter = Router();

const createRateSchema = z.object({
  zoneName: z.string().min(2),
  originCity: z.string().min(2),
  destinationCity: z.string().min(2),
  deliveryType: z.enum(["STANDARD", "EXPRESS"]),
  baseRate: z.number().positive(),
  perKgRate: z.number().positive(),
  minWeightKg: z.number().positive(),
  maxWeightKg: z.number().positive(),
  estimatedDays: z.number().int().positive(),
});

couriersRouter.get("/", (_req, res) => {
  return res.json({ items: platformStore.courierPartners });
});

couriersRouter.get("/rates", (_req, res) => {
  return res.json({ items: platformStore.courierRates });
});

couriersRouter.post(
  "/rates",
  authenticateJwt,
  requireRole("COURIER_PARTNER", "SUPER_ADMIN"),
  validateBody(createRateSchema),
  (req: AuthenticatedRequest, res) => {
    const partner =
      platformStore.courierPartners.find((p) => p.userId === req.user!.id) ??
      platformStore.courierPartners[0];
    const body = req.body as z.infer<typeof createRateSchema>;
    const rate = {
      id: `rate-${Date.now()}`,
      courierPartnerId: partner.id,
      ...body,
      isActive: true,
    };
    platformStore.courierRates.unshift(rate);
    return res.status(201).json({ rate });
  }
);

couriersRouter.patch(
  "/rates/:id/toggle",
  authenticateJwt,
  requireRole("COURIER_PARTNER", "SUPER_ADMIN"),
  (req, res) => {
    const rate = platformStore.courierRates.find((r) => r.id === req.params.id);
    if (!rate) return res.status(404).json({ error: "Rate slab not found" });
    rate.isActive = !rate.isActive;
    return res.json({ rate });
  }
);

couriersRouter.get(
  "/earnings",
  authenticateJwt,
  requireRole("COURIER_PARTNER", "SUPER_ADMIN"),
  (req: AuthenticatedRequest, res) => {
    const partner =
      platformStore.courierPartners.find((p) => p.userId === req.user!.id) ??
      platformStore.courierPartners[0];
    const shipments = platformStore.shipments.filter(
      (s) => s.courierPartnerId === partner.id
    );
    const gross = shipments.reduce((sum, s) => sum + s.estimatedCost, 0);
    const commission = shipments.reduce((sum, s) => sum + s.commissionAmount, 0);
    return res.json({
      partnerId: partner.id,
      gross,
      commission,
      net: gross - commission,
      shipmentsCount: shipments.length,
    });
  }
);
