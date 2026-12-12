import { Router } from "express";
import { z } from "zod";
import {
  AuthenticatedRequest,
  authenticateJwt,
  requireRole,
  validateBody,
} from "../../middleware/auth";
import { platformStore } from "../../store/platformStore";
import { razorpayService } from "../../integrations";

export const billingRouter = Router();

const createOrderSchema = z.object({
  amountInr: z.number().positive(),
  receipt: z.string().min(2),
});

const verifyPaymentSchema = z.object({
  razorpayOrderId: z.string().min(4),
  razorpayPaymentId: z.string().min(4),
  razorpaySignature: z.string().min(8),
  amount: z.number().positive(),
  bookingReference: z.string().optional(),
  subscriptionName: z.string().optional(),
  method: z
    .enum(["UPI", "NETBANKING", "CORPORATE_CARD", "RAZORPAY"])
    .default("RAZORPAY"),
});

const subscribeSchema = z.object({
  planCode: z.enum(["BASIC", "PROFESSIONAL", "ENTERPRISE"]),
  razorpayOrderId: z.string().optional(),
  razorpayPaymentId: z.string().optional(),
});

billingRouter.get("/plans", (_req, res) => {
  return res.json({ plans: platformStore.subscriptionPlans });
});

billingRouter.post(
  "/razorpay/order",
  authenticateJwt,
  validateBody(createOrderSchema),
  (req, res) => {
    const { amountInr, receipt } = req.body as z.infer<
      typeof createOrderSchema
    >;
    const order = razorpayService.createOrder(amountInr, receipt);
    return res.status(201).json({ order });
  }
);

billingRouter.post(
  "/razorpay/verify",
  authenticateJwt,
  validateBody(verifyPaymentSchema),
  (req: AuthenticatedRequest, res) => {
    const body = req.body as z.infer<typeof verifyPaymentSchema>;
    const valid = razorpayService.verifyPaymentSignature(
      body.razorpayOrderId,
      body.razorpayPaymentId,
      body.razorpaySignature
    );
    if (!valid) {
      return res.status(400).json({ error: "Invalid Razorpay HMAC signature" });
    }

    const user = platformStore.users.find((u) => u.id === req.user!.id);
    const payment = {
      id: `pay-${Date.now()}`,
      userId: req.user!.id,
      customerCompany: user?.companyName ?? req.user!.companyName,
      bookingReference: body.bookingReference,
      subscriptionName: body.subscriptionName,
      razorpayOrderId: body.razorpayOrderId,
      razorpayPaymentId: body.razorpayPaymentId,
      amount: body.amount,
      currency: "INR" as const,
      method: body.method,
      status: "CAPTURED" as const,
      createdAt: new Date().toISOString(),
    };
    platformStore.payments.unshift(payment);
    return res.json({ verified: true, payment });
  }
);

billingRouter.get("/payments", authenticateJwt, (req: AuthenticatedRequest, res) => {
  const items =
    req.user!.role === "SUPER_ADMIN"
      ? platformStore.payments
      : platformStore.payments.filter((p) => p.userId === req.user!.id);
  return res.json({ items });
});

billingRouter.post(
  "/payments/:id/refund-request",
  authenticateJwt,
  requireRole("BUSINESS_CUSTOMER", "SUPER_ADMIN"),
  (req: AuthenticatedRequest, res) => {
    const payment = platformStore.payments.find((p) => p.id === req.params.id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    if (
      req.user!.role !== "SUPER_ADMIN" &&
      payment.userId !== req.user!.id
    ) {
      return res.status(403).json({ error: "Forbidden" });
    }
    payment.status = "REFUND_REQUESTED";
    return res.json({ payment });
  }
);

billingRouter.get("/invoices", authenticateJwt, (req: AuthenticatedRequest, res) => {
  const items =
    req.user!.role === "SUPER_ADMIN"
      ? platformStore.invoices
      : platformStore.invoices.filter((i) => i.userId === req.user!.id);
  return res.json({ items });
});

billingRouter.post(
  "/subscribe",
  authenticateJwt,
  requireRole("BUSINESS_CUSTOMER", "SUPER_ADMIN"),
  validateBody(subscribeSchema),
  (req: AuthenticatedRequest, res) => {
    const { planCode, razorpayOrderId, razorpayPaymentId } = req.body as z.infer<
      typeof subscribeSchema
    >;
    const plan = platformStore.subscriptionPlans.find((p) => p.code === planCode);
    if (!plan) return res.status(404).json({ error: "Plan not found" });

    const customer = platformStore.users.find((u) => u.id === req.user!.id);
    if (!customer) return res.status(404).json({ error: "User not found" });

    const existing = platformStore.customerSubscriptions.find(
      (s) => s.userId === customer.id
    );
    if (existing) {
      existing.planCode = plan.code;
      existing.planName = plan.name;
      existing.monthlyPrice = plan.monthlyPrice;
      existing.shipmentLimit = plan.shipmentLimit;
      existing.status = "ACTIVE";
    } else {
      platformStore.customerSubscriptions.unshift({
        id: `sub-${Date.now()}`,
        userId: customer.id,
        planCode: plan.code,
        planName: plan.name,
        monthlyPrice: plan.monthlyPrice,
        shipmentLimit: plan.shipmentLimit,
        shipmentsUsed: 0,
        status: "ACTIVE",
        renewalDate: "2027-01-12",
      });
    }

    const now = new Date().toISOString();
    const gstAmount = Math.round(
      plan.monthlyPrice * (platformStore.settings.gstRatePct / 100)
    );
    const totalAmount = plan.monthlyPrice + gstAmount;

    platformStore.payments.unshift({
      id: `pay-${Date.now()}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      subscriptionName: `${plan.name} Plan (Monthly)`,
      razorpayOrderId:
        razorpayOrderId || `order_RZP${Math.floor(100000 + Math.random() * 899999)}`,
      razorpayPaymentId:
        razorpayPaymentId || `pay_RZP${Math.floor(100000 + Math.random() * 899999)}`,
      amount: totalAmount,
      currency: "INR",
      method: "RAZORPAY",
      status: "CAPTURED",
      createdAt: now,
    });

    platformStore.invoices.unshift({
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-SC-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      customerGstin: customer.gstNumber || "27AABCA9021K1Z5",
      bookingReference: `SUB-${plan.code}`,
      description: `ShipConnect ${plan.name} Monthly Subscription`,
      subtotal: plan.monthlyPrice,
      gstRate: platformStore.settings.gstRatePct,
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      totalAmount,
      issuedAt: now,
    });

    return res.json({
      subscription: platformStore.customerSubscriptions.find(
        (s) => s.userId === customer.id
      ),
    });
  }
);
