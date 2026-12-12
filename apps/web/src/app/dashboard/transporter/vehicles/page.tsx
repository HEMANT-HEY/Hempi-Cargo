"use client";

import React, { useState } from "react";
import { Plus, Truck } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { VEHICLE_CATEGORIES, VehicleCategory } from "@/types/domain";

export default function TransporterVehiclesPage() {
  const { state, currentUser, addVehicle, toggleVehicleAvailability } =
    usePlatform();
  const transporter =
    state.transporters.find((t) => t.userId === currentUser?.id) ??
    state.transporters[0];
  const myVehicles = state.vehicles.filter(
    (v) => v.transporterId === transporter.id
  );

  const [category, setCategory] = useState<VehicleCategory>("14 Feet Truck");
  const [regNo, setRegNo] = useState("");
  const [insuranceExpiry, setInsuranceExpiry] = useState("2027-10-15");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const spec = VEHICLE_CATEGORIES.find((c) => c.name === category)!;
    addVehicle({
      transporterId: transporter.id,
      category,
      registrationNumber: regNo.toUpperCase(),
      capacityKg: spec.capacityKg,
      dimensions: spec.dimensions,
      insuranceExpiry,
      isAvailable: true,
    });
    setRegNo("");
  };

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="Vehicle Fleet Management"
      subtitle="Register trucks across all 7 commercial categories and manage live availability"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Register Commercial Vehicle</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <Select
                label="Vehicle Category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as VehicleCategory)
                }
              >
                {VEHICLE_CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.capacityKg} kg)
                  </option>
                ))}
              </Select>
              <Input
                label="Registration Number"
                required
                placeholder="e.g. MH-43-BP-9102"
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
              />
              <Input
                label="Insurance Valid Until"
                type="date"
                required
                value={insuranceExpiry}
                onChange={(e) => setInsuranceExpiry(e.target.value)}
              />
              <Button type="submit" variant="accent" className="w-full">
                <Plus className="w-4 h-4" />
                Add Vehicle to Fleet
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8 overflow-hidden">
          <CardHeader>
            <CardTitle>Registered Vehicles ({myVehicles.length})</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Registration</th>
                  <th className="px-4 py-3 text-left">Category &amp; Deck</th>
                  <th className="px-4 py-3 text-left">Capacity</th>
                  <th className="px-4 py-3 text-left">Insurance</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myVehicles.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-3.5 font-mono font-bold text-[#0F2440]">
                      <Truck className="w-4 h-4 inline mr-1.5 text-orange-500" />
                      {v.registrationNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{v.category}</p>
                      <p className="text-xs text-slate-500">{v.dimensions}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono">{v.capacityKg} kg</td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {v.insuranceExpiry}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={v.isAvailable ? "green" : "amber"}>
                        {v.isAvailable ? "Available" : "On Trip"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleVehicleAvailability(v.id)}
                      >
                        Toggle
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
