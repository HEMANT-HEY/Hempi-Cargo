"use client";

import React from "react";
import Link from "next/link";
import { Truck, Users, ClipboardList, IndianRupee, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LogisticsAreaChart } from "@/components/logistics/AnalyticsCharts";
import { usePlatform } from "@/context/PlatformContext";
import { formatINR } from "@/lib/utils";

const FLEET_REVENUE = [
  { label: "Jul", revenue: 145000 },
  { label: "Aug", revenue: 178000 },
  { label: "Sep", revenue: 210000 },
  { label: "Oct", revenue: 194000 },
  { label: "Nov", revenue: 248000 },
  { label: "Dec", revenue: 279000 },
];

export default function TransporterDashboardPage() {
  const { state, currentUser } = usePlatform();
  const transporter =
    state.transporters.find((t) => t.userId === currentUser?.id) ??
    state.transporters[0];

  const myVehicles = state.vehicles.filter(
    (v) => v.transporterId === transporter.id
  );
  const myDrivers = state.drivers.filter(
    (d) => d.transporterId === transporter.id
  );
  const openLoads = state.transportBookings.filter(
    (b) => b.status === "OPEN_FOR_QUOTES" || b.status === "QUOTED"
  );
  const myBookings = state.transportBookings.filter(
    (b) => b.selectedTransporterId === transporter.id
  );
  const grossEarnings = myBookings.reduce(
    (sum, b) => sum + (b.acceptedAmount ?? 0),
    0
  );

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="Transporter Fleet Dashboard"
      subtitle={`${transporter.companyName} • Permit ${transporter.permitNumber}`}
      actions={
        <Link href="/dashboard/transporter/loads">
          <Button variant="accent" size="sm">
            Browse Open Loads ({openLoads.length})
          </Button>
        </Link>
      }
    >
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Available B2B Loads"
          value={openLoads.length}
          subtitle="Open for fleet quotations"
          icon={ClipboardList}
          accent="orange"
        />
        <StatCard
          title="Registered Fleet"
          value={myVehicles.length}
          subtitle={`${myVehicles.filter((v) => v.isAvailable).length} ready for dispatch`}
          icon={Truck}
          accent="navy"
        />
        <StatCard
          title="Active Drivers"
          value={myDrivers.length}
          subtitle="Verified commercial licenses"
          icon={Users}
          accent="slate"
        />
        <StatCard
          title="Confirmed Trip Revenue"
          value={formatINR(grossEarnings)}
          subtitle={`${transporter.completedTrips} lifetime trips`}
          icon={IndianRupee}
          accent="emerald"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Fleet Revenue (INR)</CardTitle>
          <Badge variant="navy">6-Month Performance</Badge>
        </CardHeader>
        <CardContent>
          <LogisticsAreaChart
            data={FLEET_REVENUE}
            dataKey="revenue"
            color="#0F2440"
            height={260}
          />
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Recent Open Load Requests</CardTitle>
          <Link
            href="/dashboard/transporter/loads"
            className="text-xs font-semibold text-[#0F2440] hover:underline flex items-center gap-1"
          >
            Submit Quotations <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Booking Ref</th>
                <th className="px-5 py-3 text-left">Route &amp; Truck</th>
                <th className="px-5 py-3 text-left">Weight</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Est. Budget</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {openLoads.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#0F2440]">
                    {b.bookingReference}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-900">
                      {b.originCity} → {b.destinationCity}
                    </p>
                    <p className="text-xs text-slate-500">{b.vehicleCategory}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono">{b.loadWeightKg} kg</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(b.status)}>
                      {b.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold">
                    {formatINR(b.budgetHint)}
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
