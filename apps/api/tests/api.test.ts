import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { platformStore } from "../src/store/platformStore";
import { razorpayService } from "../src/integrations";

const app = createApp();

async function loginAs(email: string, password = "ShipConnect@2026"): Promise<string> {
  const res = await request(app).post("/api/v1/auth/login").send({ email, password });
  expect(res.status).toBe(200);
  expect(res.body.token).toBeTruthy();
  return res.body.token as string;
}

describe("ShipConnect REST API - Phases 2, 3 & 4 Integration & Security", () => {
  beforeEach(() => {
    platformStore.reset();
  });

  it("returns health check status", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.service).toBe("shipconnect-api");
  });

  it("registers a new Business Customer, hashes password, and verifies OTP", async () => {
    const reg = await request(app).post("/api/v1/auth/register").send({
      fullName: "Arjun Kapoor",
      companyName: "Kapoor Auto Pvt Ltd",
      email: "arjun@kapoorauto.in",
      phone: "+91 98200 11223",
      password: "StrongPassword123",
      role: "BUSINESS_CUSTOMER",
      gstNumber: "27AABCK1234L1Z9",
      city: "Pune",
      state: "Maharashtra",
    });

    expect(reg.status).toBe(201);
    expect(reg.body.user.passwordHash).toBeUndefined();
    expect(reg.body.otpRequired).toBe(true);

    const otpVerify = await request(app).post("/api/v1/auth/verify-otp").send({
      email: "arjun@kapoorauto.in",
      otp: reg.body.demoOtpHint,
    });
    expect(otpVerify.status).toBe(200);
    expect(otpVerify.body.verified).toBe(true);

    const badLogin = await request(app).post("/api/v1/auth/login").send({
      email: "arjun@kapoorauto.in",
      password: "WrongPassword",
    });
    expect(badLogin.status).toBe(401);
  });

  it("enforces JWT authentication and RBAC role boundaries (401 & 403)", async () => {
    const unauth = await request(app).get("/api/v1/admin/overview");
    expect(unauth.status).toBe(401);

    const customerToken = await loginAs("ops@apexindustrial.in");
    const forbiddenAdmin = await request(app)
      .get("/api/v1/admin/overview")
      .set("Authorization", `Bearer ${customerToken}`);
    expect(forbiddenAdmin.status).toBe(403);

    const forbiddenCourier = await request(app)
      .post("/api/v1/couriers/rates")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        zoneName: "Hack",
        originCity: "Mumbai",
        destinationCity: "Delhi",
        deliveryType: "EXPRESS",
        baseRate: 100,
        perKgRate: 10,
        minWeightKg: 1,
        maxWeightKg: 100,
        estimatedDays: 1,
      });
    expect(forbiddenCourier.status).toBe(403);
  });

  it("calculates quotes, creates a shipment with GST invoice, accepts & tracks it", async () => {
    const quotesRes = await request(app)
      .get("/api/v1/shipments/quotes")
      .query({ weightKg: 10, lengthCm: 30, widthCm: 30, heightCm: 20, deliveryType: "EXPRESS" });
    expect(quotesRes.status).toBe(200);
    expect(quotesRes.body.quotes.length).toBeGreaterThan(0);

    const customerToken = await loginAs("ops@apexindustrial.in");
    const createRes = await request(app)
      .post("/api/v1/shipments")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        pickupAddress: "Plot 42 MIDC Andheri East Mumbai 400093",
        deliveryAddress: "Peenya Phase 3 Bengaluru 560058",
        originCity: "Mumbai",
        destinationCity: "Bengaluru",
        senderName: "Rohan Mehta",
        senderMobile: "9820144510",
        receiverName: "Mahesh Kulkarni",
        receiverMobile: "9845190876",
        packageType: "Industrial Valves",
        weightKg: 10,
        lengthCm: 30,
        widthCm: 30,
        heightCm: 20,
        deliveryType: "EXPRESS",
        pickupDate: "2026-12-15",
        courierPartnerId: "cour-1",
      });
    expect(createRes.status).toBe(201);
    const trackingNumber = createRes.body.shipment.trackingNumber;
    const shipmentId = createRes.body.shipment.id;

    // Courier accepts & pushes tracking milestone
    const courierToken = await loginAs("dispatch@velocityxpress.in");
    const acceptRes = await request(app)
      .post(`/api/v1/shipments/${shipmentId}/accept`)
      .set("Authorization", `Bearer ${courierToken}`)
      .send({ trackingNumber });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.shipment.status).toBe("PICKUP_SCHEDULED");

    // External carrier webhook updates tracking
    const webhookRes = await request(app)
      .post("/api/v1/shipments/webhooks/carrier")
      .send({
        trackingNumber,
        carrierCode: "VDX",
        status: "IN_TRANSIT",
        hubLocation: "Pune Hub",
      });
    expect(webhookRes.status).toBe(200);

    // Public track endpoint returns updated events
    const trackRes = await request(app).get(`/api/v1/shipments/track/${trackingNumber}`);
    expect(trackRes.status).toBe(200);
    expect(trackRes.body.shipment.status).toBe("IN_TRANSIT");
    expect(trackRes.body.shipment.trackingEvents.length).toBe(3);
  });

  it("validates bulk shipment rows and flags invalid rows while booking valid ones", async () => {
    const customerToken = await loginAs("ops@apexindustrial.in");
    const bulkRes = await request(app)
      .post("/api/v1/shipments/bulk")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        courierPartnerId: "cour-1",
        rows: [
          {
            senderName: "Rohan Mehta",
            senderMobile: "9820144510",
            originCity: "Mumbai",
            pickupAddress: "Plot 42 MIDC Mumbai",
            receiverName: "Senthil",
            receiverMobile: "9840071234",
            destinationCity: "Chennai",
            deliveryAddress: "Ambattur Estate Chennai",
            weightKg: 14,
            deliveryType: "EXPRESS",
          },
          {
            senderName: "Bad Row",
            senderMobile: "12",
            originCity: "Mumbai",
            pickupAddress: "",
            receiverName: "Nobody",
            receiverMobile: "98400",
            destinationCity: "Delhi",
            deliveryAddress: "Okhla",
            weightKg: -5,
          },
        ],
      });

    expect(bulkRes.status).toBe(201);
    expect(bulkRes.body.createdCount).toBe(1);
    expect(bulkRes.body.invalidRows.length).toBe(1);
  });

  it("handles transport booking, transporter quotation, and customer acceptance", async () => {
    const customerToken = await loginAs("ops@apexindustrial.in");
    const transporterToken = await loginAs("fleet@bharatfreight.in");

    const bookingRes = await request(app)
      .post("/api/v1/transport/bookings")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        vehicleCategory: "14 Feet Truck",
        originCity: "Mumbai",
        destinationCity: "Pune",
        pickupAddress: "MIDC Andheri East",
        deliveryAddress: "Chakan Phase 2 Pune",
        loadDescription: "CNC Machinery",
        loadWeightKg: 3000,
        scheduledDate: "2026-12-18",
      });
    expect(bookingRes.status).toBe(201);

    const quoteRes = await request(app)
      .post(`/api/v1/transport/bookings/${bookingRes.body.booking.id}/quotations`)
      .set("Authorization", `Bearer ${transporterToken}`)
      .send({
        vehicleId: "veh-1",
        driverId: "drv-1",
        quotedAmount: 8400,
        estimatedHours: 5,
        notes: "Ready for dock loading",
      });
    expect(quoteRes.status).toBe(201);

    const acceptRes = await request(app)
      .post(`/api/v1/transport/quotations/${quoteRes.body.quotation.id}/accept`)
      .set("Authorization", `Bearer ${customerToken}`);
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.booking.status).toBe("CONFIRMED");
    expect(acceptRes.body.booking.acceptedAmount).toBe(8400);
  });

  it("verifies Razorpay HMAC signatures and rejects tampered payment proofs", async () => {
    const customerToken = await loginAs("ops@apexindustrial.in");
    const orderRes = await request(app)
      .post("/api/v1/billing/razorpay/order")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({ amountInr: 2500, receipt: "rcpt_test_1" });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.order.orderId as string;
    const paymentId = "pay_RZP991122";

    const tampered = await request(app)
      .post("/api/v1/billing/razorpay/verify")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: "forged_signature_value",
        amount: 2500,
      });
    expect(tampered.status).toBe(400);

    const validSig = razorpayService.signTestPayment(orderId, paymentId);
    const verified = await request(app)
      .post("/api/v1/billing/razorpay/verify")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig,
        amount: 2500,
      });
    expect(verified.status).toBe(200);
    expect(verified.body.verified).toBe(true);
  });

  it("validates S3 upload MIME types and enforces Super Admin governance controls", async () => {
    const adminToken = await loginAs("admin@shipconnect.io");

    const badUpload = await request(app)
      .post("/api/v1/admin/documents/presign")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        folder: "kyc",
        filename: "payload.exe",
        mimeType: "application/x-msdownload",
        sizeBytes: 1024,
      });
    expect(badUpload.status).toBe(400);

    const goodUpload = await request(app)
      .post("/api/v1/admin/documents/presign")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        folder: "kyc",
        filename: "gst_certificate.pdf",
        mimeType: "application/pdf",
        sizeBytes: 150000,
      });
    expect(goodUpload.status).toBe(200);
    expect(goodUpload.body.uploadUrl).toContain("X-Amz-Algorithm=AWS4-HMAC-SHA256");

    const verifyCourier = await request(app)
      .patch("/api/v1/admin/couriers/cour-3/verify")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ verificationStatus: "VERIFIED" });
    expect(verifyCourier.status).toBe(200);
    expect(verifyCourier.body.partner.verificationStatus).toBe("VERIFIED");

    const updatePlan = await request(app)
      .patch("/api/v1/admin/plans/plan-basic")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ monthlyPrice: 1799, shipmentLimit: 15 });
    expect(updatePlan.status).toBe(200);
    expect(updatePlan.body.plan.monthlyPrice).toBe(1799);
  });
});
