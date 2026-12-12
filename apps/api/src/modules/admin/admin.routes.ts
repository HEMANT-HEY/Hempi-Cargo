import { Router } from "express";
import { z } from "zod";
import {
  AuthenticatedRequest,
  authenticateJwt,
  requireRole,
  validateBody,
  validateDocumentUpload,
} from "../../middleware/auth";
import { platformStore } from "../../store/platformStore";
import { s3Service } from "../../integrations";

export const adminRouter = Router();

const presignSchema = z.object({
  folder: z.enum(["invoices", "labels", "kyc", "bulk-manifests"]),
  filename: z.string().min(3),
  mimeType: z.string().min(3),
  sizeBytes: z.number().int().positive(),
});

const createTicketSchema = z.object({
  subject: z.string().min(3),
  category: z.enum([
    "SHIPMENT_DELAY",
    "BILLING_DISPUTE",
    "PARTNER_COMPLAINT",
    "TECHNICAL",
  ]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  description: z.string().min(5),
});

// Secure S3 document presign (any authenticated user, strict MIME & size validation)
adminRouter.post(
  "/documents/presign",
  authenticateJwt,
  validateBody(presignSchema),
  (req, res) => {
    const body = req.body as z.infer<typeof presignSchema>;
    const check = validateDocumentUpload(body.mimeType, body.sizeBytes);
    if (!check.ok) {
      return res.status(400).json({ error: check.error });
    }
    const key = s3Service.buildObjectKey(body.folder, body.filename);
    const uploadUrl = s3Service.getPresignedUploadUrl(key);
    return res.json({ key, uploadUrl });
  }
);

// Addresses & Support Tickets for authenticated users
adminRouter.get("/addresses", authenticateJwt, (req: AuthenticatedRequest, res) => {
  return res.json({
    items: platformStore.addresses.filter((a) => a.userId === req.user!.id),
  });
});

adminRouter.get("/tickets", authenticateJwt, (req: AuthenticatedRequest, res) => {
  const items =
    req.user!.role === "SUPER_ADMIN"
      ? platformStore.supportTickets
      : platformStore.supportTickets.filter((t) => t.userId === req.user!.id);
  return res.json({ items });
});

adminRouter.post(
  "/tickets",
  authenticateJwt,
  validateBody(createTicketSchema),
  (req: AuthenticatedRequest, res) => {
    const user = platformStore.users.find((u) => u.id === req.user!.id);
    const body = req.body as z.infer<typeof createTicketSchema>;
    const ticket = {
      id: `tkt-${Date.now()}`,
      ticketCode: `SUP-${Math.floor(4000 + Math.random() * 5999)}`,
      userId: req.user!.id,
      userName: user?.fullName ?? req.user!.email,
      companyName: req.user!.companyName,
      ...body,
      status: "OPEN" as const,
      createdAt: new Date().toISOString(),
    };
    platformStore.supportTickets.unshift(ticket);
    return res.status(201).json({ ticket });
  }
);

// Super Admin protected routes
adminRouter.get(
  "/overview",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (_req, res) => {
    const capturedGmv = platformStore.payments
      .filter((p) => p.status === "CAPTURED")
      .reduce((sum, p) => sum + p.amount, 0);
    const commissionsEarned = platformStore.shipments.reduce(
      (sum, s) => sum + s.commissionAmount,
      0
    );

    return res.json({
      capturedGmv,
      commissionsEarned,
      totalShipments: platformStore.shipments.length,
      totalTransportBookings: platformStore.transportBookings.length,
      usersCount: platformStore.users.length,
      settings: platformStore.settings,
    });
  }
);

adminRouter.get(
  "/users",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (_req, res) => {
    return res.json({
      items: platformStore.users.map(({ passwordHash: _p, ...u }) => u),
    });
  }
);

adminRouter.patch(
  "/users/:id/status",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (req, res) => {
    const user = platformStore.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    const status = req.body?.status;
    if (!["ACTIVE", "SUSPENDED", "PENDING_VERIFICATION", "REJECTED"].includes(status)) {
      return res.status(400).json({ error: "Invalid account status" });
    }
    user.status = status;
    return res.json({ user: { id: user.id, status: user.status } });
  }
);

adminRouter.patch(
  "/couriers/:id/verify",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (req, res) => {
    const partner = platformStore.courierPartners.find(
      (p) => p.id === req.params.id
    );
    if (!partner) return res.status(404).json({ error: "Courier partner not found" });
    const status = req.body?.verificationStatus;
    if (!["VERIFIED", "PENDING", "REJECTED"].includes(status)) {
      return res.status(400).json({ error: "Invalid verification status" });
    }
    partner.verificationStatus = status;
    return res.json({ partner });
  }
);

adminRouter.patch(
  "/transporters/:id/verify",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (req, res) => {
    const transporter = platformStore.transporters.find(
      (t) => t.id === req.params.id
    );
    if (!transporter) return res.status(404).json({ error: "Transporter not found" });
    const status = req.body?.verificationStatus;
    if (!["VERIFIED", "PENDING", "REJECTED"].includes(status)) {
      return res.status(400).json({ error: "Invalid verification status" });
    }
    transporter.verificationStatus = status;
    return res.json({ transporter });
  }
);

adminRouter.patch(
  "/payments/:id/refund",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (req, res) => {
    const payment = platformStore.payments.find((p) => p.id === req.params.id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    payment.status = "REFUNDED";
    return res.json({ payment });
  }
);

adminRouter.patch(
  "/plans/:id",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (req, res) => {
    const plan = platformStore.subscriptionPlans.find(
      (p) => p.id === req.params.id
    );
    if (!plan) return res.status(404).json({ error: "Plan not found" });
    if (typeof req.body?.monthlyPrice === "number") {
      plan.monthlyPrice = req.body.monthlyPrice;
    }
    if (req.body?.shipmentLimit === null || typeof req.body?.shipmentLimit === "number") {
      plan.shipmentLimit = req.body.shipmentLimit;
    }
    return res.json({ plan });
  }
);

adminRouter.patch(
  "/settings",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (req, res) => {
    platformStore.settings = {
      ...platformStore.settings,
      ...req.body,
    };
    return res.json({ settings: platformStore.settings });
  }
);

adminRouter.patch(
  "/tickets/:id/resolve",
  authenticateJwt,
  requireRole("SUPER_ADMIN"),
  (req, res) => {
    const ticket = platformStore.supportTickets.find(
      (t) => t.id === req.params.id
    );
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });
    ticket.status = "RESOLVED";
    ticket.resolution =
      req.body?.resolution || "Resolved by Super Admin Operations Desk";
    return res.json({ ticket });
  }
);
