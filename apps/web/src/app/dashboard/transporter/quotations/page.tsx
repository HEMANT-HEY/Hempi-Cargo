"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { usePlatform } from "@/context/PlatformContext";
import { formatDateTime, formatINR } from "@/lib/utils";

export default function TransporterQuotationsPage() {
  const { state, currentUser } = usePlatform();
  const transporter =
    state.transporters.find((t) => t.userId === currentUser?.id) ??
    state.transporters[0];
  const myQuotes = state.transportQuotations.filter(
    (q) => q.transporterId === transporter.id
  );

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="Submitted Quotations"
      subtitle="Track customer decisions on your fleet quotations"
    >
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Load Ref</th>
                <th className="px-5 py-3 text-left">Corridor</th>
                <th className="px-5 py-3 text-left">Assigned Truck &amp; Driver</th>
                <th className="px-5 py-3 text-left">Transit</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Quoted Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myQuotes.map((q) => {
                const booking = state.transportBookings.find(
                  (b) => b.id === q.transportBookingId
                );
                return (
                  <tr key={q.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-mono font-bold text-[#0F2440]">
                        {booking?.bookingReference || q.transportBookingId}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatDateTime(q.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      {booking
                        ? `${booking.originCity} → ${booking.destinationCity}`
                        : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span className="font-mono font-semibold">
                        {q.vehicleReg}
                      </span>{" "}
                      • {q.driverName}
                    </td>
                    <td className="px-5 py-3.5">{q.estimatedHours} hrs</td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusBadgeVariant(q.status)}>
                        {q.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold">
                      {formatINR(q.quotedAmount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </DashboardShell>
  );
}
