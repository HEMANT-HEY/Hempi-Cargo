"use client";

import React from "react";
import { Truck, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { formatDate, formatINR } from "@/lib/utils";

export default function TransporterBookingsPage() {
  const { state, currentUser, updateTransportBookingStatus } = usePlatform();
  const transporter =
    state.transporters.find((t) => t.userId === currentUser?.id) ??
    state.transporters[0];

  const myBookings = state.transportBookings.filter(
    (b) => b.selectedTransporterId === transporter.id
  );

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="My Transport Bookings"
      subtitle="Manage confirmed commercial truck trips and update live delivery status"
    >
      {myBookings.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500">
          No confirmed bookings yet. Once a customer accepts your quotation, the
          trip appears here.
        </Card>
      ) : (
        <div className="space-y-4">
          {myBookings.map((b) => (
            <Card
              key={b.id}
              className="p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#0F2440]">
                    {b.bookingReference}
                  </span>
                  <Badge variant={statusBadgeVariant(b.status)}>
                    {b.status.replace(/_/g, " ")}
                  </Badge>
                </div>
                <p className="text-sm font-semibold text-slate-900">
                  {b.originCity} → {b.destinationCity} • {b.vehicleCategory}
                </p>
                <p className="text-xs text-slate-500">
                  {b.customerCompany} • {b.loadDescription} • Scheduled{" "}
                  {formatDate(b.scheduledDate)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono font-bold text-[#0F2440]">
                  {formatINR(b.acceptedAmount ?? b.budgetHint)}
                </span>
                {b.status === "CONFIRMED" && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      updateTransportBookingStatus(b.id, "IN_TRANSIT")
                    }
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Start Trip (In Transit)
                  </Button>
                )}
                {b.status === "IN_TRANSIT" && (
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() =>
                      updateTransportBookingStatus(b.id, "DELIVERED")
                    }
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Delivered
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
