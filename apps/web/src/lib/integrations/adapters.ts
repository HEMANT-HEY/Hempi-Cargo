/**
 * Modular integration adapters for ShipConnect.
 * In Milestone 1, adapters provide deterministic B2B simulations using env config.
 * In Phase 2/3, swap the adapter implementations with live backend API calls without changing UI components.
 */

export const integrationConfig = {
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1",
  razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_shipconnect_demo",
  googleMapsKeyConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY),
};

export interface RazorpayOrderResult {
  orderId: string;
  paymentId: string;
  signature: string;
  amount: number;
  currency: "INR";
  method: "UPI" | "NETBANKING" | "CORPORATE_CARD";
}

export async function processRazorpayPayment(
  amountInr: number,
  method: "UPI" | "NETBANKING" | "CORPORATE_CARD"
): Promise<RazorpayOrderResult> {
  await new Promise((resolve) => setTimeout(resolve, 650));
  const rand = Math.floor(100000 + Math.random() * 900000);
  return {
    orderId: `order_RZP${rand}`,
    paymentId: `pay_RZP${rand + 17}`,
    signature: `sig_hmac_${rand}`,
    amount: amountInr,
    currency: "INR",
    method,
  };
}

export interface CarrierTrackingAdapter {
  driverName: string;
  fetchLatestCheckpoint: (trackingNumber: string) => Promise<{
    hub: string;
    carrierCode: string;
    syncedAt: string;
  }>;
}

export const carrierTrackingAdapter: CarrierTrackingAdapter = {
  driverName: "ShipConnect Unified Carrier Webhook Adapter v1",
  async fetchLatestCheckpoint(trackingNumber: string) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return {
      hub: trackingNumber.startsWith("VDX") ? "Mumbai Bhiwandi Hub" : "Delhi NCR Sort Center",
      carrierCode: trackingNumber.slice(0, 3),
      syncedAt: new Date().toISOString(),
    };
  },
};

export function estimateRouteDistanceKm(originCity: string, destinationCity: string): number {
  const o = originCity.trim().toLowerCase();
  const d = destinationCity.trim().toLowerCase();
  if (!o || !d) return 450;
  if (o === d) return 38;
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
}
