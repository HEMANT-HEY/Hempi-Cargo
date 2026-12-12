"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Star, ShieldCheck, Clock } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { DeliveryType } from "@/types/domain";
import { formatINR } from "@/lib/utils";

export default function CompareRatesPage() {
  const { calculateQuotes } = usePlatform();
  const [weightKg, setWeightKg] = useState(20);
  const [lengthCm, setLengthCm] = useState(40);
  const [widthCm, setWidthCm] = useState(35);
  const [heightCm, setHeightCm] = useState(30);
  const [speed, setSpeed] = useState<DeliveryType>("EXPRESS");

  const quotes = calculateQuotes({
    weightKg,
    lengthCm,
    widthCm,
    heightCm,
    deliveryType: speed,
  });

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Compare Courier Rates"
      subtitle="Benchmark Standard and Express B2B tariffs across verified courier partners"
    >
      <Card className="p-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            label="Actual Weight (kg)"
            type="number"
            min={0.5}
            step={0.5}
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value) || 0.5)}
          />
          <Input
            label="Length (cm)"
            type="number"
            min={1}
            value={lengthCm}
            onChange={(e) => setLengthCm(Number(e.target.value) || 1)}
          />
          <Input
            label="Width (cm)"
            type="number"
            min={1}
            value={widthCm}
            onChange={(e) => setWidthCm(Number(e.target.value) || 1)}
          />
          <Input
            label="Height (cm)"
            type="number"
            min={1}
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value) || 1)}
          />
          <Select
            label="Service Type"
            value={speed}
            onChange={(e) => setSpeed(e.target.value as DeliveryType)}
          >
            <option value="EXPRESS">Express</option>
            <option value="STANDARD">Standard</option>
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>
            Partner Quotes ({quotes.length} verified carriers)
          </CardTitle>
          <Badge variant="navy">Sorted by lowest total cost</Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Courier Partner</th>
                <th className="px-5 py-3 text-left">Zone / Tier</th>
                <th className="px-5 py-3 text-left">Chargeable Wt</th>
                <th className="px-5 py-3 text-left">Transit Time</th>
                <th className="px-5 py-3 text-left">SLA &amp; Rating</th>
                <th className="px-5 py-3 text-right">Total (incl. GST)</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotes.map((q, idx) => (
                <tr key={q.rateId} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 font-bold text-slate-900">
                    {q.courierName}
                    {idx === 0 && (
                      <Badge variant="orange" className="ml-2">
                        Best Rate
                      </Badge>
                    )}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{q.zoneName}</td>
                  <td className="px-5 py-4 font-mono">
                    {q.chargeableWeightKg} kg
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1 text-slate-700">
                      <Clock className="w-3.5 h-3.5 text-orange-500" />
                      {q.estimatedDays} day(s)
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs">
                    <span className="inline-flex items-center gap-1 mr-3 text-emerald-700 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {q.slaScore}%
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                      <Star className="w-3.5 h-3.5" />
                      {q.rating}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <p className="text-base font-extrabold text-[#0F2440]">
                      {formatINR(q.totalAmount)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Base {formatINR(q.baseAmount)} + {formatINR(q.gstAmount)} GST
                    </p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/dashboard/customer/create-shipment?speed=${speed}`}
                    >
                      <Button variant="primary" size="sm">
                        Book Now <ArrowRight className="w-3.5 h-3.5" />
                      </Button>
                    </Link>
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
