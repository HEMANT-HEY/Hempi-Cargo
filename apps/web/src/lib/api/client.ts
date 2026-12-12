/**
 * Modular REST API client for ShipConnect backend (apps/api).
 * Automatically attaches stored JWT Bearer tokens and falls back cleanly
 * when running in standalone frontend demo mode.
 */

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";
const TOKEN_STORAGE_KEY = "shipconnect_jwt_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; data?: T; error?: string; networkOffline?: boolean }> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: json.error || `HTTP ${res.status}` };
    }
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, networkOffline: true };
  }
}

export const shipConnectApi = {
  login(email: string, password: string) {
    return apiRequest<{ user: Record<string, unknown>; token: string }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
  },
  trackShipment(trackingNumber: string) {
    return apiRequest<{ shipment: Record<string, unknown> }>(
      `/shipments/track/${encodeURIComponent(trackingNumber)}`
    );
  },
  fetchQuotes(params: {
    weightKg: number;
    lengthCm: number;
    widthCm: number;
    heightCm: number;
    deliveryType: "STANDARD" | "EXPRESS";
  }) {
    const q = new URLSearchParams({
      weightKg: String(params.weightKg),
      lengthCm: String(params.lengthCm),
      widthCm: String(params.widthCm),
      heightCm: String(params.heightCm),
      deliveryType: params.deliveryType,
    });
    return apiRequest<{ quotes: unknown[] }>(`/shipments/quotes?${q.toString()}`);
  },
  createRazorpayOrder(amountInr: number, receipt: string) {
    return apiRequest<{ order: Record<string, unknown> }>(
      "/billing/razorpay/order",
      {
        method: "POST",
        body: JSON.stringify({ amountInr, receipt }),
      }
    );
  },
};
