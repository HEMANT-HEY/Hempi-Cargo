"use client";

import React, { useState } from "react";
import { Plus, Users } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";

export default function TransporterDriversPage() {
  const { state, currentUser, addDriver, toggleDriverAvailability } =
    usePlatform();
  const transporter =
    state.transporters.find((t) => t.userId === currentUser?.id) ??
    state.transporters[0];
  const myDrivers = state.drivers.filter(
    (d) => d.transporterId === transporter.id
  );
  const myVehicles = state.vehicles.filter(
    (v) => v.transporterId === transporter.id
  );

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [vehicleId, setVehicleId] = useState(myVehicles[0]?.id || "");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addDriver({
      transporterId: transporter.id,
      vehicleId: vehicleId || undefined,
      fullName,
      phone,
      licenseNumber,
      isAvailable: true,
    });
    setFullName("");
    setPhone("");
    setLicenseNumber("");
  };

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="Driver Management"
      subtitle="Maintain verified commercial drivers, license records, and truck assignments"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Add Driver</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="space-y-4">
              <Input
                label="Driver Full Name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Manpreet Singh"
              />
              <Input
                label="Mobile Number"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98110 22334"
              />
              <Input
                label="Commercial License #"
                required
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="MH43-20190011223"
              />
              <Select
                label="Primary Assigned Vehicle"
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {myVehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.registrationNumber} ({v.category})
                  </option>
                ))}
              </Select>
              <Button type="submit" variant="accent" className="w-full">
                <Plus className="w-4 h-4" />
                Register Driver
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-8 overflow-hidden">
          <CardHeader>
            <CardTitle>Driver Roster ({myDrivers.length})</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Driver</th>
                  <th className="px-4 py-3 text-left">License #</th>
                  <th className="px-4 py-3 text-left">Assigned Truck</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myDrivers.map((d) => {
                  const truck = myVehicles.find((v) => v.id === d.vehicleId);
                  return (
                    <tr key={d.id}>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">
                          <Users className="w-3.5 h-3.5 inline mr-1.5 text-[#0F2440]" />
                          {d.fullName}
                        </p>
                        <p className="text-xs text-slate-500">{d.phone}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        {d.licenseNumber}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs">
                        {truck ? truck.registrationNumber : "Pool Driver"}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={d.isAvailable ? "green" : "amber"}>
                          {d.isAvailable ? "Available" : "Assigned"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleDriverAvailability(d.id)}
                        >
                          Toggle
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
