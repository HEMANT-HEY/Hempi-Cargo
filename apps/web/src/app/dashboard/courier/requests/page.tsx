"use client";

import React, { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { formatDate, formatINR, generateTrackingNumber } from "@/lib/utils";

export default function CourierRequestsPage() {
  const { state, currentUser, acceptCourierRequest, rejectCourierRequest } =
    usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];

  const requests = state.shipments.filter(
    (s) =>
      s.courierPartnerId === partner.id && s.status === "BOOKING_CONFIRMED"
  );

  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>(
    {}
  );

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="New Booking Requests"
      subtitle="Accept incoming business bookings, assign tracking numbers, or decline out-of-lane orders"
    >
      {requests.length === 0 ? (
        <Card className="p-12 text-center text-sm text-slate-500">
          No pending booking requests right now. Create a new shipment from the{" "}
          <strong>Business Customer</strong> portal to see it arrive here live!
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((s) => (
            <Card key={s.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#0F2440]">
                    {s.bookingReference}
                  </span>
                  <Badge variant="orange">{s.deliveryType}</Badge>
                  <Badge variant="amber">Awaiting Acceptance</Badge>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {s.customerCompany} • {s.originCity} → {s.destinationCity}
                </p>
                <p className="text-xs text-slate-500">
                  {s.packageType} • {s.weightKg} kg • Pickup {formatDate(s.pickupDate)} • Net Payout{" "}
                  <strong className="text-slate-800">
                    {formatINR(s.estimatedCost - s.commissionAmount)}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  value={
                    trackingDrafts[s.id] ??
                    (s.trackingNumber === "PENDING-ASSIGN"
                      ? generateTrackingNumber("VDX")
                      : s.trackingNumber)
                  }
                  onChange={(e) =>
                    setTrackingDrafts((prev) => ({
                      ...prev,
                      [s.id]: e.target.value,
                    }))
                  }
                  placeholder="Assign Tracking #"
                  className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-mono w-44"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    acceptCourierRequest(s.id, trackingDrafts[s.id])
                  }
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Accept &amp; Assign
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    rejectCourierRequest(s.id, "Lane capacity unavailable")
                  }
                >
                  <XCircle className="w-4 h-4 text-rose-600" />
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
