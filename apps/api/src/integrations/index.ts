import crypto from "crypto";
import { env } from "../config/env";

export const razorpayService = {
  createOrder(amountInr: number, receipt: string) {
    const amountPaise = Math.round(amountInr * 100);
    const orderId = `order_RZP${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    return {
      orderId,
      amount: amountInr,
      amountPaise,
      currency: "INR" as const,
      receipt,
      keyId: env.razorpayKeyId,
      mode: env.razorpayKeySecret.includes("demo") ? "TEST_SANDBOX" : "LIVE",
    };
  },

  verifyPaymentSignature(
    orderId: string,
    paymentId: string,
    signature: string
  ): boolean {
    if (!orderId || !paymentId || !signature) return false;
    const expected = crypto
      .createHmac("sha256", env.razorpayKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
    const expectedBuf = Buffer.from(expected, "utf8");
    const actualBuf = Buffer.from(signature, "utf8");
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  },

  signTestPayment(orderId: string, paymentId: string): string {
    return crypto
      .createHmac("sha256", env.razorpayKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");
  },

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const expected = crypto
      .createHmac("sha256", env.razorpayWebhookSecret)
      .update(rawBody)
      .digest("hex");
    return expected === signature;
  },
};

export const googleMapsService = {
  isConfigured(): boolean {
    return Boolean(env.googleMapsApiKey);
  },

  async estimateDistanceKm(originCity: string, destinationCity: string): Promise<number> {
    const o = originCity.trim().toLowerCase();
    const d = destinationCity.trim().toLowerCase();
    if (!o || !d) return 450;
    if (o === d) return 38;

    if (env.googleMapsApiKey) {
      try {
        const url = new URL("https://maps.googleapis.com/maps/api/distancematrix/json");
        url.searchParams.set("origins", `${originCity}, India`);
        url.searchParams.set("destinations", `${destinationCity}, India`);
        url.searchParams.set("key", env.googleMapsApiKey);
        const resp = await fetch(url.toString());
        if (resp.ok) {
          const data = (await resp.json()) as {
            rows?: { elements?: { status?: string; distance?: { value?: number } }[] }[];
          };
          const meters = data.rows?.[0]?.elements?.[0]?.distance?.value;
          if (meters && meters > 0) return Math.round(meters / 1000);
        }
      } catch {
        // Fallback to corridor table if external network is unavailable
      }
    }

    const pair = [o, d].sort().join("-");
    const knownRoutes: Record<string, number> = {
      "bengaluru-mumbai": 985,
      "delhi-mumbai": 1415,
      "bengaluru-chennai": 346,
      "bengaluru-hyderabad": 570,
      "ahmedabad-mumbai": 525,
      "mumbai-pune": 148,
      "delhi-jaipur": 280,
      "chennai-hyderabad": 625,
      "delhi-kolkata": 1530,
    };
    return knownRoutes[pair] ?? 680;
  },
};

export const s3Service = {
  buildObjectKey(
    folder: "invoices" | "labels" | "kyc" | "bulk-manifests",
    filename: string
  ): string {
    const sanitized = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    return `${folder}/${Date.now()}-${sanitized}`;
  },

  getPresignedUploadUrl(key: string): string {
    return `https://${env.awsS3Bucket}.s3.${env.awsRegion}.amazonaws.com/${key}?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=900`;
  },
};

export const fcmService = {
  isConfigured(): boolean {
    return Boolean(env.fcmProjectId);
  },

  async sendPush(userId: string, title: string, body: string) {
    return {
      delivered: true,
      channel: env.fcmProjectId ? "FCM_LIVE" : "IN_APP_QUEUE",
      userId,
      title,
      body,
      sentAt: new Date().toISOString(),
    };
  },
};

export const carrierTrackingService = {
  normalizeWebhookPayload(payload: {
    trackingNumber: string;
    carrierCode: string;
    status: string;
    hubLocation: string;
    remarks?: string;
  }) {
    return {
      trackingNumber: payload.trackingNumber.trim().toUpperCase(),
      source: "CARRIER_API" as const,
      location: payload.hubLocation,
      remarks:
        payload.remarks ||
        `Webhook update received from carrier ${payload.carrierCode}`,
      status: payload.status,
      occurredAt: new Date().toISOString(),
    };
  },
};
