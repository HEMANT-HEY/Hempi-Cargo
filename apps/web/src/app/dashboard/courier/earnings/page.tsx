"use client";

import React, { useState } from "react";
import { IndianRupee, CheckCircle2, Percent } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { formatDate, formatINR } from "@/lib/utils";

export default function CourierEarningsPage() {
  const { state, currentUser } = usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];
  const myShipments = state.shipments.filter(
    (s) => s.courierPartnerId === partner.id
  );

  const [settledIds, setSettledIds] = useState<string[]>(["shp-2"]);
  const [payoutNotice, setPayoutNotice] = useState<string | null>(null);

  const gross = myShipments.reduce((sum, s) => sum + s.estimatedCost, 0);
  const commission = myShipments.reduce((sum, s) => sum + s.commissionAmount, 0);
  const net = gross - commission;

  const handleRequestSettlement = () => {
    setSettledIds(myShipments.map((s) => s.id));
    setPayoutNotice(
      `Settlement batch initiated via Razorpay Route for ${formatINR(net)}.`
    );
  };

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="Earnings & Settlements"
      subtitle="Track gross freight, platform commission deductions, and bank payouts"
      actions={
        <Button variant="accent" size="sm" onClick={handleRequestSettlement}>
          Request Settlement Batch
        </Button>
      }
    >
      {payoutNotice && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{payoutNotice}</span>
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard
          title="Gross Shipping Revenue"
          value={formatINR(gross)}
          icon={IndianRupee}
          accent="navy"
        />
        <StatCard
          title="Platform Commission"
          value={formatINR(commission)}
          subtitle={`${state.settings.courierCommissionPct}% marketplace fee`}
          icon={Percent}
          accent="orange"
        />
        <StatCard
          title="Net Settlement Payable"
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
                <th className="px-5 py-3 text-left">Booking / Tracking</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-right">Gross</th>
                <th className="px-5 py-3 text-right">Commission</th>
                <th className="px-5 py-3 text-right">Net Payout</th>
                <th className="px-5 py-3 text-right">Settlement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myShipments.map((s) => {
                const isSettled = settledIds.includes(s.id);
                return (
                  <tr key={s.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-mono font-bold text-[#0F2440]">
                        {s.trackingNumber}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDate(s.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">{s.customerCompany}</td>
                    <td className="px-5 py-3.5 text-right font-mono">
                      {formatINR(s.estimatedCost)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-rose-600">
                      -{formatINR(s.commissionAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold">
                      {formatINR(s.estimatedCost - s.commissionAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Badge variant={isSettled ? "green" : "amber"}>
                        {isSettled ? "Settled" : "Pending Payout"}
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
