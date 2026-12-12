"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { DeliveryType } from "@/types/domain";
import { formatINR } from "@/lib/utils";

export default function CourierRatesPage() {
  const { state, currentUser, addCourierRate, toggleCourierRate } = usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];
  const myRates = state.courierRates.filter(
    (r) => r.courierPartnerId === partner.id
  );

  const [zoneName, setZoneName] = useState("West-South Industrial Corridor");
  const [originCity, setOriginCity] = useState("Mumbai");
  const [destinationCity, setDestinationCity] = useState("Bengaluru");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("EXPRESS");
  const [baseRate, setBaseRate] = useState(290);
  const [perKgRate, setPerKgRate] = useState(65);
  const [minWeightKg, setMinWeightKg] = useState(0.5);
  const [maxWeightKg, setMaxWeightKg] = useState(300);
  const [estimatedDays, setEstimatedDays] = useState(2);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addCourierRate({
      courierPartnerId: partner.id,
      zoneName,
      originCity,
      destinationCity,
      deliveryType,
      baseRate,
      perKgRate,
      minWeightKg,
      maxWeightKg,
      estimatedDays,
      isActive: true,
    });
  };

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="Shipping Rates & Lanes"
      subtitle="Publish and toggle weight slabs, speed tiers, and delivery lanes"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Add Rate Slab</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-3.5">
              <Input
                label="Zone / Tariff Name"
                required
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Origin City"
                  required
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                />
                <Input
                  label="Destination City"
                  required
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                />
              </div>
              <Select
                label="Delivery Type"
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value as DeliveryType)}
              >
                <option value="EXPRESS">Express</option>
                <option value="STANDARD">Standard</option>
              </Select>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Base Rate (INR)"
                  type="number"
                  required
                  value={baseRate}
                  onChange={(e) => setBaseRate(Number(e.target.value))}
                />
                <Input
                  label="Per Kg (INR)"
                  type="number"
                  required
                  value={perKgRate}
                  onChange={(e) => setPerKgRate(Number(e.target.value))}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  label="Min kg"
                  type="number"
                  step="0.5"
                  value={minWeightKg}
                  onChange={(e) => setMinWeightKg(Number(e.target.value))}
                />
                <Input
                  label="Max kg"
                  type="number"
                  value={maxWeightKg}
                  onChange={(e) => setMaxWeightKg(Number(e.target.value))}
                />
                <Input
                  label="SLA Days"
                  type="number"
                  value={estimatedDays}
                  onChange={(e) => setEstimatedDays(Number(e.target.value))}
                />
              </div>
              <Button type="submit" variant="accent" className="w-full">
                <Plus className="w-4 h-4" />
                Publish Rate Slab
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8 overflow-hidden">
          <CardHeader>
            <CardTitle>Published Tariff Slabs ({myRates.length})</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Zone / Lane</th>
                  <th className="px-4 py-3 text-left">Speed</th>
                  <th className="px-4 py-3 text-left">Base + Per Kg</th>
                  <th className="px-4 py-3 text-left">Weight Band</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myRates.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{r.zoneName}</p>
                      <p className="text-xs text-slate-500">
                        {r.originCity} → {r.destinationCity} ({r.estimatedDays}d)
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          r.deliveryType === "EXPRESS" ? "orange" : "navy"
                        }
                      >
                        {r.deliveryType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-mono">
                      {formatINR(r.baseRate)} + {formatINR(r.perKgRate)}/kg
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs">
                      {r.minWeightKg}–{r.maxWeightKg} kg
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={r.isActive ? "green" : "slate"}>
                        {r.isActive ? "Active" : "Paused"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleCourierRate(r.id)}
                      >
                        {r.isActive ? "Pause" : "Activate"}
                      </Button>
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
