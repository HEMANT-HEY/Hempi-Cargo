"use client";

import React from "react";
import { PackageCheck, Truck, AlertTriangle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { SHIPMENT_STATUS_LABELS } from "@/types/domain";

export default function CourierDeliveriesPage() {
  const { state, currentUser, updateShipmentStatus } = usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];

  const activeDeliveries = state.shipments.filter(
    (s) =>
      s.courierPartnerId === partner.id &&
      [
        "PICKED_UP",
        "IN_TRANSIT",
        "ARRIVED_AT_HUB",
        "OUT_FOR_DELIVERY",
      ].includes(s.status)
  );

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="Delivery Management"
      subtitle="Dispatch last-mile delivery runs and record Proof of Delivery or exceptions"
    >
      {activeDeliveries.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500">
          No shipments currently in transit or out for delivery.
        </Card>
      ) : (
        <div className="space-y-4">
          {activeDeliveries.map((s) => (
            <Card
              key={s.id}
              className="p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#0F2440]">
                    {s.trackingNumber}
                  </span>
                  <Badge variant={statusBadgeVariant(s.status)}>
                    {SHIPMENT_STATUS_LABELS[s.status]}
                  </Badge>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  To: {s.receiverName} ({s.receiverMobile}) • {s.destinationCity}
                </p>
                <p className="text-xs text-slate-500">{s.deliveryAddress}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {s.status !== "OUT_FOR_DELIVERY" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateShipmentStatus(
                        s.id,
                        "OUT_FOR_DELIVERY",
                        `${s.destinationCity} Last-Mile`,
                        "Assigned to delivery executive"
                      )
                    }
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Out for Delivery
                  </Button>
                )}
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    updateShipmentStatus(
                      s.id,
                      "DELIVERED",
                      s.destinationCity,
                      `Signed POD collected from ${s.receiverName}`
                    )
                  }
                >
                  <PackageCheck className="w-3.5 h-3.5" />
                  Mark Delivered
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateShipmentStatus(
                      s.id,
                      "DELIVERY_FAILED",
                      s.destinationCity,
                      "Receiver dock closed — re-attempt scheduled"
                    )
                  }
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                  Failed
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
