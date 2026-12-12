"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { formatINR } from "@/lib/utils";

export default function AdminCommissionsPage() {
  const { state, updatePlatformSettings } = usePlatform();
  const [courierPct, setCourierPct] = useState(
    state.settings.courierCommissionPct
  );
  const [transportPct, setTransportPct] = useState(
    state.settings.transportCommissionPct
  );
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformSettings({
      courierCommissionPct: courierPct,
      transportCommissionPct: transportPct,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Commission Management"
      subtitle="Configure marketplace booking commission percentages and audit partner deductions"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Global Commission Rules</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Courier Booking Commission (%)"
                type="number"
                min={0}
                max={40}
                step={0.5}
                value={courierPct}
                onChange={(e) => setCourierPct(Number(e.target.value))}
              />
              <Input
                label="Transport Booking Commission (%)"
                type="number"
                min={0}
                max={40}
                step={0.5}
                value={transportPct}
                onChange={(e) => setTransportPct(Number(e.target.value))}
              />
              <Button type="submit" variant="primary" className="w-full">
                Update Commission Rates
              </Button>
              {saved && (
                <p className="text-xs text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> New commission rates
                  applied to future bookings!
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8 overflow-hidden">
          <CardHeader>
            <CardTitle>Shipment Commission Ledger</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Booking Ref</th>
                  <th className="px-4 py-3 text-left">Courier Partner</th>
                  <th className="px-4 py-3 text-right">Freight Base</th>
                  <th className="px-4 py-3 text-right">Commission Earned</th>
                  <th className="px-4 py-3 text-right">Partner Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.shipments.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#0F2440]">
                      {s.bookingReference}
                    </td>
                    <td className="px-4 py-3.5">{s.courierCompanyName}</td>
                    <td className="px-4 py-3.5 text-right font-mono">
                      {formatINR(s.estimatedCost)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono font-semibold text-orange-600">
                      {formatINR(s.commissionAmount)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono">
                      {formatINR(s.estimatedCost - s.commissionAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
