"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { formatINR } from "@/lib/utils";

export default function PricingPage() {
  const { state } = usePlatform();
  const [monthlyShipments, setMonthlyShipments] = useState(120);

  const recommendedCode =
    monthlyShipments <= 10
      ? "BASIC"
      : monthlyShipments <= 200
      ? "PROFESSIONAL"
      : "ENTERPRISE";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <section className="bg-[#0F2440] text-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 text-center">
          <Badge variant="orange">Business Subscription Plans</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold">
            Predictable Monthly Plans for Growing Supply Chains
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto">
            Pricing and shipment limits update dynamically from the Super Admin
            plan configuration.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12 flex-1">
        {/* Interactive Volume Recommender */}
        <Card className="p-6 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Plan Recommender
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              Monthly dispatch volume:{" "}
              <span className="text-orange-600">{monthlyShipments} shipments</span>
            </h2>
            <p className="text-xs text-slate-500">
              Recommended tier:{" "}
              <span className="font-semibold text-[#0F2440]">
                {recommendedCode}
              </span>
            </p>
          </div>
          <div className="w-full sm:w-80">
            <input
              type="range"
              min={5}
              max={350}
              step={5}
              value={monthlyShipments}
              onChange={(e) => setMonthlyShipments(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>5/mo</span>
              <span>100/mo</span>
              <span>200/mo</span>
              <span>350+/mo</span>
            </div>
          </div>
        </Card>

        <div className="grid md:grid-cols-3 gap-6">
          {state.subscriptionPlans.map((plan) => {
            const isRec = plan.code === recommendedCode;
            return (
              <Card
                key={plan.id}
                className={`p-6 flex flex-col justify-between ${
                  isRec || plan.highlighted
                    ? "border-2 border-orange-500 shadow-lg"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold text-slate-900">
                      {plan.name}
                    </h3>
                    {isRec && <Badge variant="orange">Best Fit</Badge>}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{plan.tagline}</p>
                  <p className="mt-5 text-3xl font-extrabold text-[#0F2440]">
                    {formatINR(plan.monthlyPrice)}
                    <span className="text-sm font-normal text-slate-500">
                      /mo
                    </span>
                  </p>
                  <p className="text-xs font-semibold text-slate-600 mt-1">
                    Limit:{" "}
                    {plan.shipmentLimit
                      ? `${plan.shipmentLimit} shipments/month`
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

                <Link href="/dashboard/customer/subscriptions" className="mt-6 block">
                  <Button
                    variant={isRec || plan.highlighted ? "accent" : "primary"}
                    className="w-full"
                  >
                    Activate {plan.name}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>

        <Card className="p-6 bg-slate-100/80 border border-slate-200 text-sm text-slate-700 flex flex-wrap justify-between gap-4">
          <span>
            Marketplace booking commission: Courier{" "}
            <strong>{state.settings.courierCommissionPct}%</strong> • Transport{" "}
            <strong>{state.settings.transportCommissionPct}%</strong> (GST{" "}
            {state.settings.gstRatePct}% applicable)
          </span>
          <Link
            href="/contact"
            className="font-semibold text-[#0F2440] hover:underline"
          >
            Request custom enterprise contract →
          </Link>
        </Card>
      </section>

      <PublicFooter />
    </div>
  );
}
