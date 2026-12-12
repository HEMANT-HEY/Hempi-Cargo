"use client";

import React from "react";
import Link from "next/link";
import {
  Inbox,
  PackageCheck,
  IndianRupee,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LogisticsBarChart } from "@/components/logistics/AnalyticsCharts";
import { usePlatform } from "@/context/PlatformContext";
import { SHIPMENT_STATUS_LABELS } from "@/types/domain";
import { formatINR } from "@/lib/utils";

const COURIER_WEEK_DATA = [
  { label: "Mon", parcels: 42, delivered: 39 },
  { label: "Tue", parcels: 51, delivered: 48 },
  { label: "Wed", parcels: 47, delivered: 46 },
  { label: "Thu", parcels: 63, delivered: 60 },
  { label: "Fri", parcels: 58, delivered: 55 },
  { label: "Sat", parcels: 34, delivered: 33 },
];

export default function CourierDashboardPage() {
  const { state, currentUser } = usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];

  const myShipments = state.shipments.filter(
    (s) => s.courierPartnerId === partner.id
  );
  const newRequests = myShipments.filter(
    (s) => s.status === "BOOKING_CONFIRMED"
  );
  const netEarnings = myShipments.reduce(
    (sum, s) => sum + (s.estimatedCost - s.commissionAmount),
    0
  );

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="Courier Partner Dashboard"
      subtitle={`${partner.companyName} • Verification: ${partner.verificationStatus}`}
      actions={
        <Link href="/dashboard/courier/requests">
          <Button variant="accent" size="sm">
            Review New Requests ({newRequests.length})
          </Button>
        </Link>
      }
    >
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="New Booking Requests"
          value={newRequests.length}
          subtitle="Awaiting AWB assignment"
          icon={Inbox}
          accent="orange"
        />
        <StatCard
          title="Assigned Shipments"
          value={myShipments.length}
          subtitle={`${partner.totalDelivered} lifetime delivered`}
          icon={PackageCheck}
          accent="navy"
        />
        <StatCard
          title="Net Payout Earnings"
          value={formatINR(netEarnings)}
          subtitle={`After ${state.settings.courierCommissionPct}% commission`}
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          title="On-Time SLA Score"
          value={`${partner.slaScore}%`}
          subtitle={`Partner Rating ${partner.rating}/5`}
          icon={ShieldCheck}
          accent="slate"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Weekly Parcel Volume vs Delivered</CardTitle>
          <Badge variant="navy">Operations</Badge>
        </CardHeader>
        <CardContent>
          <LogisticsBarChart
            data={COURIER_WEEK_DATA}
            primaryKey="parcels"
            secondaryKey="delivered"
            height={260}
          />
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Active Shipments Queue</CardTitle>
          <Link
            href="/dashboard/courier/shipments"
            className="text-xs font-semibold text-[#0F2440] hover:underline flex items-center gap-1"
          >
            Manage All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Tracking #</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Net Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myShipments.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-[#0F2440]">
                    {s.trackingNumber}
                  </td>
                  <td className="px-5 py-3.5">{s.customerCompany}</td>
                  <td className="px-5 py-3.5">
                    {s.originCity} → {s.destinationCity}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(s.status)}>
                      {SHIPMENT_STATUS_LABELS[s.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold">
                    {formatINR(s.estimatedCost - s.commissionAmount)}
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
