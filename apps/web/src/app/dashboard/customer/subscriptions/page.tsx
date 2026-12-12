"use client";

import React, { useState } from "react";
import { CheckCircle2, Crown } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RazorpayCheckoutModal } from "@/components/logistics/RazorpayCheckoutModal";
import { usePlatform } from "@/context/PlatformContext";
import { SubscriptionPlan } from "@/types/domain";
import { formatINR } from "@/lib/utils";
import { RazorpayOrderResult } from "@/lib/integrations/adapters";

export default function CustomerSubscriptionsPage() {
  const { state, currentUser, upgradeSubscription } = usePlatform();
  const uid = currentUser?.id ?? "usr-cust-1";
  const currentSub =
    state.customerSubscriptions.find((s) => s.userId === uid) ??
    state.customerSubscriptions[0];

  const [pendingPlan, setPendingPlan] = useState<SubscriptionPlan | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleCheckoutSuccess = (res: RazorpayOrderResult) => {
    if (!pendingPlan) return;
    upgradeSubscription(pendingPlan.code, res);
    setMessage(
      `Subscription switched to ${pendingPlan.name} (${formatINR(
        pendingPlan.monthlyPrice
      )}/month). GST invoice generated.`
    );
    setPendingPlan(null);
  };

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Monthly Subscription Plans"
      subtitle="Manage your B2B dispatch quota and unlock bulk uploads & negotiated rates"
    >
      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {currentSub && (
        <Card className="p-6 bg-[#0F2440] text-white flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-orange-400" />
              <span className="text-xs uppercase tracking-wider text-slate-300 font-semibold">
                Active Business Plan
              </span>
            </div>
            <h2 className="text-2xl font-bold">{currentSub.planName} Plan</h2>
            <p className="text-xs text-slate-300">
              {currentSub.shipmentsUsed} shipments used this cycle • Limit:{" "}
              {currentSub.shipmentLimit ?? "Custom / Unlimited"} • Renews{" "}
              {currentSub.renewalDate}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold text-orange-400">
              {formatINR(currentSub.monthlyPrice)}
              <span className="text-xs text-slate-300 font-normal">/mo</span>
            </p>
          </div>
        </Card>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {state.subscriptionPlans.map((plan) => {
          const isCurrent = currentSub?.planCode === plan.code;
          return (
            <Card
              key={plan.id}
              className={`p-6 flex flex-col justify-between ${
                isCurrent ? "border-2 border-[#0F2440]" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">
                    {plan.name}
                  </h3>
                  {isCurrent ? (
                    <Badge variant="green">Current Plan</Badge>
                  ) : plan.highlighted ? (
                    <Badge variant="orange">Recommended</Badge>
                  ) : null}
                </div>
                <p className="text-xs text-slate-500 mt-1">{plan.tagline}</p>
                <p className="mt-5 text-3xl font-extrabold text-[#0F2440]">
                  {formatINR(plan.monthlyPrice)}
                  <span className="text-sm font-normal text-slate-500">/mo</span>
                </p>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  Monthly Limit:{" "}
                  {plan.shipmentLimit
                    ? `${plan.shipmentLimit} shipments`
                    : "Custom / Unlimited"}
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                variant={isCurrent ? "outline" : "accent"}
                className="mt-6 w-full"
                disabled={isCurrent}
                onClick={() => setPendingPlan(plan)}
              >
                {isCurrent ? "Active Plan" : `Switch to ${plan.name}`}
              </Button>
            </Card>
          );
        })}
      </div>

      {pendingPlan && (
        <RazorpayCheckoutModal
          open={Boolean(pendingPlan)}
          onClose={() => setPendingPlan(null)}
          amount={Math.round(
            pendingPlan.monthlyPrice * (1 + state.settings.gstRatePct / 100)
          )}
          title={`Activate ${pendingPlan.name} Plan`}
          description={`Monthly subscription (${
            pendingPlan.shipmentLimit ?? "Unlimited"
          } shipments)`}
          onSuccess={handleCheckoutSuccess}
        />
      )}
    </DashboardShell>
  );
}
