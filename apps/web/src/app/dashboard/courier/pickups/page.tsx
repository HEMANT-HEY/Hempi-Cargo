"use client";

import React from "react";
import { Navigation, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { SHIPMENT_STATUS_LABELS } from "@/types/domain";

export default function CourierPickupsPage() {
  const { state, currentUser, updateShipmentStatus } = usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];

  const pickupQueue = state.shipments.filter(
    (s) =>
      s.courierPartnerId === partner.id &&
      (s.status === "BOOKING_CONFIRMED" || s.status === "PICKUP_SCHEDULED")
  );

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="Pickup Management"
      subtitle="Schedule dock pickups and mark parcels collected into origin hub"
    >
      {pickupQueue.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500">
          All scheduled pickups have been collected.
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {pickupQueue.map((s) => (
            <Card key={s.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#0F2440]">
                  {s.trackingNumber}
                </span>
                <Badge variant={statusBadgeVariant(s.status)}>
                  {SHIPMENT_STATUS_LABELS[s.status]}
                </Badge>
              </div>
              <p className="text-sm font-semibold text-slate-900">
                {s.senderName} ({s.senderMobile})
              </p>
              <p className="text-xs text-slate-600">{s.pickupAddress}</p>
              <p className="text-xs text-slate-500">
                Pickup Date: {s.pickupDate} • Weight: {s.weightKg} kg
              </p>
              <div className="pt-2 flex gap-2">
                {s.status === "BOOKING_CONFIRMED" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateShipmentStatus(
                        s.id,
                        "PICKUP_SCHEDULED",
                        `${s.originCity} Dispatch`,
                        "Pickup van dispatched to shipper dock"
                      )
                    }
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Schedule Van
                  </Button>
                )}
                <Button
                  variant="accent"
                  size="sm"
                  onClick={() =>
                    updateShipmentStatus(
                      s.id,
                      "PICKED_UP",
                      s.originCity,
                      "Parcel scanned and picked up from shipper"
                    )
                  }
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Picked Up
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
