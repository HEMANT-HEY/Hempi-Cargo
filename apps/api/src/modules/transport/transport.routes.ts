import { Router } from "express";
import { z } from "zod";
import {
  AuthenticatedRequest,
  authenticateJwt,
  requireRole,
  validateBody,
} from "../../middleware/auth";
import { platformStore } from "../../store/platformStore";
import { googleMapsService } from "../../integrations";

export const transportRouter = Router();

const vehicleCategories = [
  "Tata Ace",
  "Pickup Truck",
  "Mini Truck",
  "14 Feet Truck",
  "17 Feet Truck",
  "20 Feet Truck",
  "Container Truck",
] as const;

const createBookingSchema = z.object({
  vehicleCategory: z.enum(vehicleCategories),
  originCity: z.string().min(2),
  destinationCity: z.string().min(2),
  pickupAddress: z.string().min(5),
  deliveryAddress: z.string().min(5),
  loadDescription: z.string().min(3),
  loadWeightKg: z.number().positive(),
  scheduledDate: z.string().min(4),
  budgetHint: z.number().positive().optional(),
});

const submitQuoteSchema = z.object({
  vehicleId: z.string().min(2),
  driverId: z.string().min(2),
  quotedAmount: z.number().positive(),
  estimatedHours: z.number().int().positive(),
  notes: z.string().default("GPS truck ready"),
});

const addVehicleSchema = z.object({
  category: z.enum(vehicleCategories),
  registrationNumber: z.string().min(4),
  capacityKg: z.number().positive(),
  dimensions: z.string().min(3),
  insuranceExpiry: z.string().min(4),
});

const addDriverSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(8),
  licenseNumber: z.string().min(4),
  vehicleId: z.string().optional(),
});

transportRouter.get("/distance", async (req, res) => {
  const origin = String(req.query.origin || "Mumbai");
  const destination = String(req.query.destination || "Pune");
  const distanceKm = await googleMapsService.estimateDistanceKm(
    origin,
    destination
  );
  return res.json({
    origin,
    destination,
    distanceKm,
    source: googleMapsService.isConfigured() ? "GOOGLE_MAPS_API" : "CORRIDOR_MODEL",
  });
});

transportRouter.get("/bookings", authenticateJwt, (req: AuthenticatedRequest, res) => {
  const user = req.user!;
  let bookings = platformStore.transportBookings;
  if (user.role === "BUSINESS_CUSTOMER") {
    bookings = bookings.filter((b) => b.customerId === user.id);
  }
  return res.json({
    bookings,
    quotations: platformStore.transportQuotations,
  });
});

transportRouter.post(
  "/bookings",
  authenticateJwt,
  requireRole("BUSINESS_CUSTOMER", "SUPER_ADMIN"),
  validateBody(createBookingSchema),
  async (req: AuthenticatedRequest, res) => {
    const body = req.body as z.infer<typeof createBookingSchema>;
    const customer = platformStore.users.find((u) => u.id === req.user!.id);
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const dist = await googleMapsService.estimateDistanceKm(
      body.originCity,
      body.destinationCity
    );
    const booking = {
      id: `tb-${Date.now()}`,
      bookingReference: `TR-${Math.floor(100000 + Math.random() * 899999)}`,
      customerId: customer.id,
      customerCompany: customer.companyName,
      vehicleCategory: body.vehicleCategory,
      originCity: body.originCity,
      destinationCity: body.destinationCity,
      pickupAddress: body.pickupAddress,
      deliveryAddress: body.deliveryAddress,
      loadDescription: body.loadDescription,
      loadWeightKg: body.loadWeightKg,
      scheduledDate: body.scheduledDate,
      budgetHint: body.budgetHint ?? dist * 40,
      status: "OPEN_FOR_QUOTES" as const,
      createdAt: new Date().toISOString(),
    };
    platformStore.transportBookings.unshift(booking);
    return res.status(201).json({ booking });
  }
);

transportRouter.post(
  "/bookings/:id/quotations",
  authenticateJwt,
  requireRole("TRANSPORTER", "SUPER_ADMIN"),
  validateBody(submitQuoteSchema),
  (req: AuthenticatedRequest, res) => {
    const booking = platformStore.transportBookings.find(
      (b) => b.id === req.params.id
    );
    if (!booking) return res.status(404).json({ error: "Load booking not found" });

    const transporter =
      platformStore.transporters.find((t) => t.userId === req.user!.id) ??
      platformStore.transporters[0];
    const body = req.body as z.infer<typeof submitQuoteSchema>;
    const vehicle = platformStore.vehicles.find((v) => v.id === body.vehicleId);
    const driver = platformStore.drivers.find((d) => d.id === body.driverId);

    const quotation = {
      id: `tq-${Date.now()}`,
      transportBookingId: booking.id,
      transporterId: transporter.id,
      transporterName: transporter.companyName,
      transporterRating: transporter.rating,
      vehicleId: body.vehicleId,
      vehicleReg: vehicle?.registrationNumber ?? "N/A",
      driverId: body.driverId,
      driverName: driver?.fullName ?? "Assigned Driver",
      quotedAmount: body.quotedAmount,
      estimatedHours: body.estimatedHours,
      notes: body.notes,
      status: "PENDING" as const,
      createdAt: new Date().toISOString(),
    };

    platformStore.transportQuotations.unshift(quotation);
    if (booking.status === "OPEN_FOR_QUOTES") booking.status = "QUOTED";

    return res.status(201).json({ quotation });
  }
);

transportRouter.post(
  "/quotations/:id/accept",
  authenticateJwt,
  requireRole("BUSINESS_CUSTOMER", "SUPER_ADMIN"),
  (req: AuthenticatedRequest, res) => {
    const quote = platformStore.transportQuotations.find(
      (q) => q.id === req.params.id
    );
    if (!quote) return res.status(404).json({ error: "Quotation not found" });

    const booking = platformStore.transportBookings.find(
      (b) => b.id === quote.transportBookingId
    );
    if (!booking) return res.status(404).json({ error: "Booking not found" });

    platformStore.transportQuotations.forEach((q) => {
      if (q.transportBookingId === booking.id) {
        q.status = q.id === quote.id ? "ACCEPTED" : "REJECTED";
      }
    });

    booking.status = "CONFIRMED";
    booking.selectedTransporterId = quote.transporterId;
    booking.selectedTransporterName = quote.transporterName;
    booking.acceptedAmount = quote.quotedAmount;

    const now = new Date().toISOString();
    const gstAmount = Math.round(
      quote.quotedAmount * (platformStore.settings.gstRatePct / 100)
    );
    const totalAmount = quote.quotedAmount + gstAmount;

    platformStore.invoices.unshift({
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-SC-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: booking.customerId,
      customerCompany: booking.customerCompany,
      customerGstin: "27AABCA9021K1Z5",
      bookingReference: booking.bookingReference,
      description: `${booking.vehicleCategory} Transport ${booking.originCity} → ${booking.destinationCity}`,
      subtotal: quote.quotedAmount,
      gstRate: platformStore.settings.gstRatePct,
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      totalAmount,
      issuedAt: now,
    });

    return res.json({ booking, acceptedQuotation: quote });
  }
);

transportRouter.patch(
  "/bookings/:id/status",
  authenticateJwt,
  requireRole("TRANSPORTER", "SUPER_ADMIN"),
  (req, res) => {
    const booking = platformStore.transportBookings.find(
      (b) => b.id === req.params.id
    );
    if (!booking) return res.status(404).json({ error: "Booking not found" });
    const status = req.body?.status;
    if (
      !["CONFIRMED", "IN_TRANSIT", "DELIVERED", "CANCELLED"].includes(status)
    ) {
      return res.status(400).json({ error: "Invalid transport status" });
    }
    booking.status = status;
    return res.json({ booking });
  }
);

transportRouter.get(
  "/vehicles",
  authenticateJwt,
  requireRole("TRANSPORTER", "SUPER_ADMIN"),
  (req: AuthenticatedRequest, res) => {
    const transporter =
      platformStore.transporters.find((t) => t.userId === req.user!.id) ??
      platformStore.transporters[0];
    const items =
      req.user!.role === "SUPER_ADMIN"
        ? platformStore.vehicles
        : platformStore.vehicles.filter(
            (v) => v.transporterId === transporter.id
          );
    return res.json({ items });
  }
);

transportRouter.post(
  "/vehicles",
  authenticateJwt,
  requireRole("TRANSPORTER", "SUPER_ADMIN"),
  validateBody(addVehicleSchema),
  (req: AuthenticatedRequest, res) => {
    const transporter =
      platformStore.transporters.find((t) => t.userId === req.user!.id) ??
      platformStore.transporters[0];
    const body = req.body as z.infer<typeof addVehicleSchema>;
    const vehicle = {
      id: `veh-${Date.now()}`,
      transporterId: transporter.id,
      ...body,
      isAvailable: true,
    };
    platformStore.vehicles.unshift(vehicle);
    return res.status(201).json({ vehicle });
  }
);

transportRouter.get(
  "/drivers",
  authenticateJwt,
  requireRole("TRANSPORTER", "SUPER_ADMIN"),
  (req: AuthenticatedRequest, res) => {
    const transporter =
      platformStore.transporters.find((t) => t.userId === req.user!.id) ??
      platformStore.transporters[0];
    const items =
      req.user!.role === "SUPER_ADMIN"
        ? platformStore.drivers
        : platformStore.drivers.filter(
            (d) => d.transporterId === transporter.id
          );
    return res.json({ items });
  }
);

transportRouter.post(
  "/drivers",
  authenticateJwt,
  requireRole("TRANSPORTER", "SUPER_ADMIN"),
  validateBody(addDriverSchema),
  (req: AuthenticatedRequest, res) => {
    const transporter =
      platformStore.transporters.find((t) => t.userId === req.user!.id) ??
      platformStore.transporters[0];
    const body = req.body as z.infer<typeof addDriverSchema>;
    const driver = {
      id: `drv-${Date.now()}`,
      transporterId: transporter.id,
      ...body,
      isAvailable: true,
    };
    platformStore.drivers.unshift(driver);
    return res.status(201).json({ driver });
  }
);
