"use client";

import React from "react";
import Link from "next/link";
import { Zap, Shield, Scale, CheckCircle2, ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { formatINR } from "@/lib/utils";

export default function CourierServicesPage() {
  const { state } = usePlatform();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <section className="bg-[#0F2440] text-white py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <Badge variant="orange">Courier Aggregation</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold">
            Multi-Carrier B2B Courier Services
          </h1>
          <p className="text-slate-300 max-w-2xl">
            Compare live Standard and Express tariffs from verified courier
            partners, optimize volumetric weight charges, and print standardized
            airway bills.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10 flex-1">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Zap,
              title: "Express Air & Priority",
              desc: "1–2 day metro-to-metro delivery for urgent spares, pharma, and high-value B2B shipments.",
            },
            {
              icon: Scale,
              title: "Surface Economy B2B",
              desc: "Cost-optimized multi-box surface parcel routing up to 1,000 kg per manifest.",
            },
            {
              icon: Shield,
              title: "Verified SLA Accountability",
              desc: "Every courier partner displays historical on-time SLA score and verified GST/license status.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="p-6 space-y-3">
                <Icon className="w-6 h-6 text-orange-500" />
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </Card>
            );
          })}
        </div>

        <Card className="overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Active Verified Courier Tariff Matrix
              </h3>
              <p className="text-xs text-slate-500">
                Real-time tariffs published by partners on HempiCargo
              </p>
            </div>
            <Link href="/dashboard/customer/create-shipment">
              <Button variant="accent" size="sm">
                Book Courier Shipment
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3 text-left">Courier Partner</th>
                  <th className="px-6 py-3 text-left">Service Tier</th>
                  <th className="px-6 py-3 text-left">Base Fare</th>
                  <th className="px-6 py-3 text-left">Per Kg</th>
                  <th className="px-6 py-3 text-left">Transit SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.courierRates
                  .filter((r) => r.isActive)
                  .map((r) => {
                    const p = state.courierPartners.find(
                      (cp) => cp.id === r.courierPartnerId
                    );
                    return (
                      <tr key={r.id}>
                        <td className="px-6 py-3.5 font-semibold text-slate-900">
                          {p?.companyName}
                          <span className="ml-2 text-xs text-emerald-600 font-normal">
                            <CheckCircle2 className="w-3.5 h-3.5 inline mr-0.5" />
                            {p?.slaScore}% SLA
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <Badge
                            variant={
                              r.deliveryType === "EXPRESS" ? "orange" : "navy"
                            }
                          >
                            {r.deliveryType}
                          </Badge>
                        </td>
                        <td className="px-6 py-3.5 font-mono">
                          {formatINR(r.baseRate)}
                        </td>
                        <td className="px-6 py-3.5 font-mono">
                          {formatINR(r.perKgRate)}/kg
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">
                          {r.estimatedDays} business day(s)
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <PublicFooter />
    </div>
  );
}
