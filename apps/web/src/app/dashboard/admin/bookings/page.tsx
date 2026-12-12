"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { usePlatform } from "@/context/PlatformContext";
import { formatDate, formatINR } from "@/lib/utils";

export default function AdminBookingsPage() {
  const { state } = usePlatform();

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Booking Management"
      subtitle="Unified ledger of all commercial transport bookings and courier orders"
    >
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>
            Commercial Transport Bookings ({state.transportBookings.length})
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Reference</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-left">Vehicle &amp; Route</th>
                <th className="px-5 py-3 text-left">Assigned Transporter</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.transportBookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#0F2440]">
                    {b.bookingReference}
                    <p className="text-[11px] font-sans font-normal text-slate-400">
                      {formatDate(b.scheduledDate)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">{b.customerCompany}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {b.vehicleCategory}
                    </p>
                    <p className="text-xs text-slate-500">
                      {b.originCity} → {b.destinationCity} ({b.loadWeightKg} kg)
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {b.selectedTransporterName || "Collecting Quotations"}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(b.status)}>
                      {b.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-bold">
                    {formatINR(b.acceptedAmount ?? b.budgetHint)}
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
