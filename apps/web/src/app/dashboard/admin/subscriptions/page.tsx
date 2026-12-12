"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { SubscriptionPlan } from "@/types/domain";
import { formatINR } from "@/lib/utils";

function PlanEditorCard({ plan }: { plan: SubscriptionPlan }) {
  const { updateSubscriptionPlan } = usePlatform();
  const [price, setPrice] = useState(plan.monthlyPrice);
  const [limit, setLimit] = useState(
    plan.shipmentLimit === null ? "" : String(plan.shipmentLimit)
  );
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSubscriptionPlan(plan.id, {
      monthlyPrice: price,
      shipmentLimit: limit.trim() === "" ? null : Number(limit),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
          <p className="text-xs text-slate-500">{plan.code}</p>
        </div>
        <Badge variant="navy">{formatINR(plan.monthlyPrice)}/mo</Badge>
      </div>
      <form onSubmit={handleSave} className="space-y-3">
        <Input
          label="Monthly Price (INR)"
          type="number"
          required
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
        />
        <Input
          label="Monthly Shipment Limit (blank = Custom/Unlimited)"
          type="number"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          placeholder="Unlimited"
        />
        <Button type="submit" variant="primary" size="sm" className="w-full">
          Save {plan.name} Tier
        </Button>
        {saved && (
          <p className="text-xs text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Synced to Pricing &amp;
            Customer Portal
          </p>
        )}
      </form>
    </Card>
  );
}

export default function AdminSubscriptionsPage() {
  const { state } = usePlatform();

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Subscription Plan Management"
      subtitle="Modify Basic, Professional, and Enterprise plan pricing and monthly shipment limits"
    >
      <div className="grid md:grid-cols-3 gap-6">
        {state.subscriptionPlans.map((plan) => (
          <PlanEditorCard key={plan.id} plan={plan} />
        ))}
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Active Business Subscribers</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-left">Plan</th>
                <th className="px-5 py-3 text-left">Usage</th>
                <th className="px-5 py-3 text-left">Renewal Date</th>
                <th className="px-5 py-3 text-right">Monthly Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.customerSubscriptions.map((sub) => {
                const u = state.users.find((usr) => usr.id === sub.userId);
                return (
                  <tr key={sub.id}>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {u?.companyName || sub.userId}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="orange">{sub.planName}</Badge>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      {sub.shipmentsUsed} / {sub.shipmentLimit ?? "Unlimited"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {sub.renewalDate}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold">
                      {formatINR(sub.monthlyPrice)}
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
