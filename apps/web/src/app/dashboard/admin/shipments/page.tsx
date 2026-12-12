"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { SHIPMENT_STATUS_LABELS, ShipmentStatus } from "@/types/domain";
import { formatINR } from "@/lib/utils";

export default function AdminShipmentsPage() {
  const { state, updateShipmentStatus } = usePlatform();
  const [filter, setFilter] = useState("ALL");

  const rows = state.shipments.filter(
    (s) => filter === "ALL" || s.status === filter
  );

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Global Shipment Management"
      subtitle="Monitor every marketplace parcel and intervene on stalled or escalated deliveries"
    >
      <Card className="p-4 flex items-center justify-between gap-4">
        <span className="text-sm font-semibold text-slate-700">
          Showing {rows.length} of {state.shipments.length} shipments
        </span>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="ALL">All Statuses</option>
          {Object.entries(SHIPMENT_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Tracking #</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-left">Courier</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-right">Admin Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#0F2440]">
                    {s.trackingNumber}
                  </td>
                  <td className="px-5 py-3.5">{s.customerCompany}</td>
                  <td className="px-5 py-3.5">{s.courierCompanyName}</td>
                  <td className="px-5 py-3.5">
                    {s.originCity} → {s.destinationCity}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(s.status)}>
                      {SHIPMENT_STATUS_LABELS[s.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono">
                    {formatINR(s.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {s.status !== "DELIVERED" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          updateShipmentStatus(
                            s.id,
                            "DELIVERED" as ShipmentStatus,
                            s.destinationCity,
                            "Resolved & closed by Super Admin override"
                          )
                        }
                      >
                        Mark Delivered
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-400">Closed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </DashboardShell>
  );
}
