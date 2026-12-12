import { Router } from "express";
import { z } from "zod";
import {
  AuthenticatedRequest,
  authenticateJwt,
  requireRole,
  validateBody,
} from "../../middleware/auth";
import { platformStore } from "../../store/platformStore";
import {
  carrierTrackingService,
  fcmService,
  s3Service,
} from "../../integrations";
import { ShipmentStatus } from "../../types/domain";

export const shipmentsRouter = Router();

const quoteQuerySchema = z.object({
  weightKg: z.coerce.number().positive(),
  lengthCm: z.coerce.number().positive().default(30),
  widthCm: z.coerce.number().positive().default(30),
  heightCm: z.coerce.number().positive().default(20),
  deliveryType: z.enum(["STANDARD", "EXPRESS"]).default("EXPRESS"),
});

const createShipmentSchema = z.object({
  pickupAddress: z.string().min(5),
  deliveryAddress: z.string().min(5),
  originCity: z.string().min(2),
  destinationCity: z.string().min(2),
  senderName: z.string().min(2),
  senderMobile: z.string().min(8),
  receiverName: z.string().min(2),
  receiverMobile: z.string().min(8),
  packageType: z.string().min(2),
  weightKg: z.number().positive(),
  lengthCm: z.number().positive(),
  widthCm: z.number().positive(),
  heightCm: z.number().positive(),
  deliveryType: z.enum(["STANDARD", "EXPRESS"]),
  pickupDate: z.string().min(4),
  courierPartnerId: z.string().min(2),
  razorpayOrderId: z.string().optional(),
  razorpayPaymentId: z.string().optional(),
});

const bulkRowSchema = z.object({
  senderName: z.string().min(2),
  senderMobile: z.string().min(10),
  originCity: z.string().min(2),
  pickupAddress: z.string().min(5),
  receiverName: z.string().min(2),
  receiverMobile: z.string().min(10),
  destinationCity: z.string().min(2),
  deliveryAddress: z.string().min(5),
  packageType: z.string().default("General Cargo"),
  weightKg: z.number().positive(),
  lengthCm: z.number().positive().default(30),
  widthCm: z.number().positive().default(30),
  heightCm: z.number().positive().default(20),
  deliveryType: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  pickupDate: z.string().default("2026-12-15"),
});

const bulkCreateSchema = z.object({
  courierPartnerId: z.string().min(2),
  rows: z.array(z.record(z.unknown())).min(1),
});

const statusUpdateSchema = z.object({
  status: z.enum([
    "BOOKING_CONFIRMED",
    "PICKUP_SCHEDULED",
    "PICKED_UP",
    "IN_TRANSIT",
    "ARRIVED_AT_HUB",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "DELIVERY_FAILED",
    "RETURNED",
  ]),
  location: z.string().min(2),
  remarks: z.string().min(2),
});

// Public tracking lookup
shipmentsRouter.get("/track/:trackingNumber", (req, res) => {
  const q = req.params.trackingNumber.trim().toLowerCase();
  const shipment = platformStore.shipments.find(
    (s) =>
      s.trackingNumber.toLowerCase() === q ||
      s.bookingReference.toLowerCase() === q
  );
  if (!shipment) {
    return res.status(404).json({ error: "Shipment not found" });
  }
  return res.json({ shipment });
});

// Rate calculation endpoint
shipmentsRouter.get("/quotes", (req, res) => {
  const parsed = quoteQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid rate query parameters" });
  }
  const quotes = platformStore.calculateCourierQuotes(parsed.data);
  return res.json({ quotes });
});

// List shipments scoped by role
shipmentsRouter.get("/", authenticateJwt, (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  let items = platformStore.shipments;

  if (user.role === "BUSINESS_CUSTOMER") {
    items = items.filter((s) => s.customerId === user.id);
  } else if (user.role === "COURIER_PARTNER") {
    const partner = platformStore.courierPartners.find(
      (p) => p.userId === user.id
    );
    items = partner
      ? items.filter((s) => s.courierPartnerId === partner.id)
      : [];
  }

  return res.json({ items });
});

// Create single shipment booking (Customer / Admin)
shipmentsRouter.post(
  "/",
  authenticateJwt,
  requireRole("BUSINESS_CUSTOMER", "SUPER_ADMIN"),
  validateBody(createShipmentSchema),
  async (req: AuthenticatedRequest, res) => {
    const body = req.body as z.infer<typeof createShipmentSchema>;
    const customer = platformStore.users.find((u) => u.id === req.user!.id);
    const partner = platformStore.courierPartners.find(
      (p) => p.id === body.courierPartnerId
    );
    if (!customer || !partner) {
      return res.status(404).json({ error: "Customer or courier partner not found" });
    }

    const sub = platformStore.customerSubscriptions.find(
      (s) => s.userId === customer.id && s.status === "ACTIVE"
    );
    if (
      sub &&
      sub.shipmentLimit !== null &&
      sub.shipmentsUsed >= sub.shipmentLimit
    ) {
      return res.status(403).json({
        error: "Monthly subscription shipment limit reached. Upgrade your plan.",
      });
    }

    const quotes = platformStore.calculateCourierQuotes({
      weightKg: body.weightKg,
      lengthCm: body.lengthCm,
      widthCm: body.widthCm,
      heightCm: body.heightCm,
      deliveryType: body.deliveryType,
    });
    const matchedQuote = quotes.find(
      (q) => q.courierPartnerId === partner.id
    );
    if (!matchedQuote) {
      return res.status(400).json({
        error: "Selected courier partner has no active rate slab for this weight/speed",
      });
    }

    const now = new Date().toISOString();
    const trackingNumber = `SHP${Math.floor(10000000 + Math.random() * 89999999)}`;
    const bookingReference = `BK-${Math.floor(100000 + Math.random() * 899999)}`;
    const commissionAmount = Math.round(
      matchedQuote.baseAmount * (platformStore.settings.courierCommissionPct / 100)
    );

    const shipment = {
      id: `shp-${Date.now()}`,
      trackingNumber,
      bookingReference,
      customerId: customer.id,
      customerCompany: customer.companyName,
      courierPartnerId: partner.id,
      courierCompanyName: partner.companyName,
      pickupAddress: body.pickupAddress,
      deliveryAddress: body.deliveryAddress,
      originCity: body.originCity,
      destinationCity: body.destinationCity,
      senderName: body.senderName,
      senderMobile: body.senderMobile,
      receiverName: body.receiverName,
      receiverMobile: body.receiverMobile,
      packageType: body.packageType,
      weightKg: matchedQuote.chargeableWeightKg,
      lengthCm: body.lengthCm,
      widthCm: body.widthCm,
      heightCm: body.heightCm,
      deliveryType: body.deliveryType,
      pickupDate: body.pickupDate,
      estimatedCost: matchedQuote.baseAmount,
      gstAmount: matchedQuote.gstAmount,
      totalAmount: matchedQuote.totalAmount,
      commissionAmount,
      status: "BOOKING_CONFIRMED" as const,
      labelS3Key: s3Service.buildObjectKey("labels", `${trackingNumber}.pdf`),
      createdAt: now,
      trackingEvents: [
        {
          id: `evt-${Date.now()}`,
          status: "BOOKING_CONFIRMED" as const,
          location: body.originCity,
          remarks: `Booked with ${partner.companyName}`,
          source: "SYSTEM" as const,
          timestamp: now,
        },
      ],
    };

    platformStore.shipments.unshift(shipment);
    if (sub) sub.shipmentsUsed += 1;

    platformStore.payments.unshift({
      id: `pay-${Date.now()}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      bookingReference,
      razorpayOrderId:
        body.razorpayOrderId || `order_RZP${Math.floor(100000 + Math.random() * 899999)}`,
      razorpayPaymentId:
        body.razorpayPaymentId || `pay_RZP${Math.floor(100000 + Math.random() * 899999)}`,
      amount: matchedQuote.totalAmount,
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
      bookingReference,
      description: `${body.deliveryType} Courier ${body.originCity} → ${body.destinationCity} (${matchedQuote.chargeableWeightKg} kg)`,
      subtotal: matchedQuote.baseAmount,
      gstRate: platformStore.settings.gstRatePct,
      cgst: Number((matchedQuote.gstAmount / 2).toFixed(2)),
      sgst: Number((matchedQuote.gstAmount / 2).toFixed(2)),
      totalAmount: matchedQuote.totalAmount,
      pdfS3Key: s3Service.buildObjectKey("invoices", `${bookingReference}.pdf`),
      issuedAt: now,
    });

    await fcmService.sendPush(
      partner.userId,
      "New Shipment Request",
      `${bookingReference} from ${customer.companyName} (${body.originCity} → ${body.destinationCity})`
    );

    return res.status(201).json({ shipment });
  }
);

// Bulk shipment validation & creation
shipmentsRouter.post(
  "/bulk",
  authenticateJwt,
  requireRole("BUSINESS_CUSTOMER", "SUPER_ADMIN"),
  validateBody(bulkCreateSchema),
  (req: AuthenticatedRequest, res) => {
    const { courierPartnerId, rows } = req.body as z.infer<
      typeof bulkCreateSchema
    >;
    const partner = platformStore.courierPartners.find(
      (p) => p.id === courierPartnerId
    );
    const customer = platformStore.users.find((u) => u.id === req.user!.id);
    if (!partner || !customer) {
      return res.status(404).json({ error: "Customer or courier partner not found" });
    }

    const validItems: z.infer<typeof bulkRowSchema>[] = [];
    const invalidRows: { rowNumber: number; errors: string[] }[] = [];

    rows.forEach((raw, idx) => {
      const parsed = bulkRowSchema.safeParse(raw);
      if (parsed.success) {
        validItems.push(parsed.data);
      } else {
        invalidRows.push({
          rowNumber: idx + 1,
          errors: parsed.error.issues.map(
            (i) => `${i.path.join(".")}: ${i.message}`
          ),
        });
      }
    });

    if (validItems.length === 0) {
      return res.status(400).json({
        error: "All rows failed validation",
        invalidRows,
      });
    }

    const batchId = `BULK-${Math.floor(100000 + Math.random() * 899999)}`;
    const now = new Date().toISOString();
    let totalSubtotal = 0;

    const created = validItems.map((item, idx) => {
      const rate =
        platformStore.courierRates.find(
          (r) =>
            r.courierPartnerId === partner.id &&
            r.deliveryType === item.deliveryType
        ) ?? platformStore.courierRates[0];
      const cw = platformStore.calculateChargeableWeight(
        item.weightKg,
        item.lengthCm,
        item.widthCm,
        item.heightCm
      );
      const estimatedCost = Math.round(rate.baseRate + cw * rate.perKgRate);
      const gstAmount = Math.round(
        estimatedCost * (platformStore.settings.gstRatePct / 100)
      );
      totalSubtotal += estimatedCost;

      const s = {
        id: `shp-${Date.now()}-${idx}`,
        trackingNumber: `SHP${Math.floor(10000000 + Math.random() * 89999999)}`,
        bookingReference: `BK-${Math.floor(100000 + Math.random() * 899999)}`,
        customerId: customer.id,
        customerCompany: customer.companyName,
        courierPartnerId: partner.id,
        courierCompanyName: partner.companyName,
        pickupAddress: item.pickupAddress,
        deliveryAddress: item.deliveryAddress,
        originCity: item.originCity,
        destinationCity: item.destinationCity,
        senderName: item.senderName,
        senderMobile: item.senderMobile,
        receiverName: item.receiverName,
        receiverMobile: item.receiverMobile,
        packageType: item.packageType,
        weightKg: cw,
        lengthCm: item.lengthCm,
        widthCm: item.widthCm,
        heightCm: item.heightCm,
        deliveryType: item.deliveryType,
        pickupDate: item.pickupDate,
        estimatedCost,
        gstAmount,
        totalAmount: estimatedCost + gstAmount,
        commissionAmount: Math.round(
          estimatedCost * (platformStore.settings.courierCommissionPct / 100)
        ),
        status: "BOOKING_CONFIRMED" as const,
        bulkBatchId: batchId,
        createdAt: now,
        trackingEvents: [
          {
            id: `evt-${Date.now()}-${idx}`,
            status: "BOOKING_CONFIRMED" as const,
            location: item.originCity,
            remarks: `Bulk manifest ${batchId} confirmed`,
            source: "SYSTEM" as const,
            timestamp: now,
          },
        ],
      };
      platformStore.shipments.unshift(s);
      return s;
    });

    const totalGst = Math.round(
      totalSubtotal * (platformStore.settings.gstRatePct / 100)
    );
    const totalAmount = totalSubtotal + totalGst;
    platformStore.invoices.unshift({
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-SC-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      customerGstin: customer.gstNumber || "27AABCA9021K1Z5",
      bookingReference: batchId,
      description: `Bulk Shipment Manifest (${created.length} parcels)`,
      subtotal: totalSubtotal,
      gstRate: platformStore.settings.gstRatePct,
      cgst: Number((totalGst / 2).toFixed(2)),
      sgst: Number((totalGst / 2).toFixed(2)),
      totalAmount,
      issuedAt: now,
    });

    return res.status(201).json({
      batchId,
      createdCount: created.length,
      invalidRows,
      shipments: created,
    });
  }
);

// Courier accept & assign tracking number
shipmentsRouter.post(
  "/:id/accept",
  authenticateJwt,
  requireRole("COURIER_PARTNER", "SUPER_ADMIN"),
  (req, res) => {
    const shipment = platformStore.shipments.find((s) => s.id === req.params.id);
    if (!shipment) return res.status(404).json({ error: "Shipment not found" });

    const requestedTracking =
      typeof req.body?.trackingNumber === "string"
        ? req.body.trackingNumber.trim()
        : "";
    shipment.trackingNumber =
      requestedTracking ||
      (shipment.trackingNumber === "PENDING-ASSIGN"
        ? `VDX${Math.floor(10000000 + Math.random() * 89999999)}`
        : shipment.trackingNumber);
    shipment.status = "PICKUP_SCHEDULED";
    shipment.trackingEvents.push({
      id: `evt-${Date.now()}`,
      status: "PICKUP_SCHEDULED",
      location: `${shipment.originCity} Hub`,
      remarks: `Accepted and assigned tracking ${shipment.trackingNumber}`,
      source: "COURIER_PARTNER",
      timestamp: new Date().toISOString(),
    });

    return res.json({ shipment });
  }
);

// Update shipment status (Courier / Admin)
shipmentsRouter.patch(
  "/:id/status",
  authenticateJwt,
  requireRole("COURIER_PARTNER", "SUPER_ADMIN"),
  validateBody(statusUpdateSchema),
  (req, res) => {
    const shipment = platformStore.shipments.find((s) => s.id === req.params.id);
    if (!shipment) return res.status(404).json({ error: "Shipment not found" });

    const { status, location, remarks } = req.body as z.infer<
      typeof statusUpdateSchema
    >;
    shipment.status = status;
    shipment.trackingEvents.push({
      id: `evt-${Date.now()}`,
      status,
      location,
      remarks,
      source: "COURIER_PARTNER",
      timestamp: new Date().toISOString(),
    });

    return res.json({ shipment });
  }
);

// External Carrier Tracking Webhook endpoint
shipmentsRouter.post("/webhooks/carrier", (req, res) => {
  const normalized = carrierTrackingService.normalizeWebhookPayload(req.body);
  const shipment = platformStore.shipments.find(
    (s) => s.trackingNumber === normalized.trackingNumber
  );
  if (!shipment) {
    return res.status(404).json({ error: "Tracking number not found" });
  }

  shipment.status = normalized.status as ShipmentStatus;
  shipment.trackingEvents.push({
    id: `evt-${Date.now()}`,
    status: shipment.status,
    location: normalized.location,
    remarks: normalized.remarks,
    source: "CARRIER_API",
    timestamp: normalized.occurredAt,
  });

  return res.json({ accepted: true, trackingNumber: shipment.trackingNumber });
});
