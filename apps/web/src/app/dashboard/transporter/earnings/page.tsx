"use client";

import React from "react";
import { IndianRupee, Percent, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { usePlatform } from "@/context/PlatformContext";
import { formatDate, formatINR } from "@/lib/utils";

export default function TransporterEarningsPage() {
  const { state, currentUser } = usePlatform();
  const transporter =
    state.transporters.find((t) => t.userId === currentUser?.id) ??
    state.transporters[0];
  const myBookings = state.transportBookings.filter(
    (b) => b.selectedTransporterId === transporter.id
  );

  const commRate = state.settings.transportCommissionPct / 100;
  const gross = myBookings.reduce((s, b) => s + (b.acceptedAmount ?? 0), 0);
  const commission = Math.round(gross * commRate);
  const net = gross - commission;

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="Fleet Earnings & Payouts"
      subtitle="Trip-level freight revenue, commission breakdown, and settlement status"
    >
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard
          title="Gross Trip Revenue"
          value={formatINR(gross)}
          icon={IndianRupee}
          accent="navy"
        />
        <StatCard
          title="Platform Fee"
          value={formatINR(commission)}
          subtitle={`${state.settings.transportCommissionPct}% transport commission`}
          icon={Percent}
          accent="orange"
        />
        <StatCard
          title="Net Payout"
          value={formatINR(net)}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Booking Ref</th>
                <th className="px-5 py-3 text-left">Corridor</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-right">Gross</th>
                <th className="px-5 py-3 text-right">Net Payout</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myBookings.map((b) => {
                const amt = b.acceptedAmount ?? 0;
                const fee = Math.round(amt * commRate);
                return (
                  <tr key={b.id}>
                    <td className="px-5 py-3.5 font-mono font-bold text-[#0F2440]">
                      {b.bookingReference}
                      <p className="text-xs font-sans font-normal text-slate-400">
                        {formatDate(b.scheduledDate)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      {b.originCity} → {b.destinationCity}
                    </td>
                    <td className="px-5 py-3.5">{b.customerCompany}</td>
                    <td className="px-5 py-3.5 text-right font-mono">
                      {formatINR(amt)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold">
                      {formatINR(amt - fee)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Badge
                        variant={b.status === "DELIVERED" ? "green" : "amber"}
                      >
                        {b.status === "DELIVERED"
                          ? "Settled"
                          : "Escrow Held"}
                      </Badge>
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
