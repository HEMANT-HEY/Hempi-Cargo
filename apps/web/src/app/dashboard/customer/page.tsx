"use client";

import React from "react";
import Link from "next/link";
import {
  Package,
  Truck,
  IndianRupee,
  Crown,
  PlusCircle,
  FileSpreadsheet,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LogisticsAreaChart } from "@/components/logistics/AnalyticsCharts";
import { usePlatform } from "@/context/PlatformContext";
import { SHIPMENT_STATUS_LABELS } from "@/types/domain";
import { formatDate, formatINR } from "@/lib/utils";

const MONTHLY_CHART_DATA = [
  { label: "Jul", shipments: 28, spend: 42000 },
  { label: "Aug", shipments: 34, spend: 51500 },
  { label: "Sep", shipments: 41, spend: 63200 },
  { label: "Oct", shipments: 38, spend: 58900 },
  { label: "Nov", shipments: 49, spend: 74100 },
  { label: "Dec", shipments: 54, spend: 82600 },
];

export default function CustomerDashboardPage() {
  const { state, currentUser } = usePlatform();
  const uid = currentUser?.id ?? "usr-cust-1";

  const myShipments = state.shipments.filter((s) => s.customerId === uid);
  const myTransport = state.transportBookings.filter((t) => t.customerId === uid);
  const myPayments = state.payments.filter((p) => p.userId === uid);
  const mySub =
    state.customerSubscriptions.find((s) => s.userId === uid) ??
    state.customerSubscriptions[0];

  const totalSpend = myPayments
    .filter((p) => p.status === "CAPTURED")
    .reduce((sum, p) => sum + p.amount, 0);

  const activeCount = myShipments.filter(
    (s) => s.status !== "DELIVERED" && s.status !== "RETURNED"
  ).length;

  const usagePct = mySub?.shipmentLimit
    ? Math.min(100, Math.round((mySub.shipmentsUsed / mySub.shipmentLimit) * 100))
    : 24;

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Customer Dashboard"
      subtitle={`Welcome back, ${currentUser?.fullName || "Rohan Mehta"} • ${
        currentUser?.companyName || "Apex Industrial Supplies"
      }`}
      actions={
        <>
          <Link href="/dashboard/customer/bulk-shipment">
            <Button variant="outline" size="sm">
              <FileSpreadsheet className="w-4 h-4" />
              Bulk Upload
            </Button>
          </Link>
          <Link href="/dashboard/customer/create-shipment">
            <Button variant="accent" size="sm">
              <PlusCircle className="w-4 h-4" />
              Create Shipment
            </Button>
          </Link>
        </>
      }
    >
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Shipments"
          value={myShipments.length}
          subtitle={`${activeCount} currently active`}
          trend="+14% MoM"
          icon={Package}
          accent="navy"
        />
        <StatCard
          title="Transport Requests"
          value={myTransport.length}
          subtitle="FTL & commercial trucks"
          icon={Truck}
          accent="orange"
        />
        <StatCard
          title="Total Logistics Spend"
          value={formatINR(totalSpend)}
          subtitle="GST invoices generated"
          icon={IndianRupee}
          accent="emerald"
        />
        <StatCard
          title="Active Plan"
          value={mySub?.planName || "Professional"}
          subtitle={
            mySub?.shipmentLimit
              ? `${mySub.shipmentsUsed}/${mySub.shipmentLimit} shipments used`
              : "Unlimited shipments"
          }
          icon={Crown}
          accent="slate"
        />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8">
          <CardHeader>
            <CardTitle>Monthly Shipment Volume</CardTitle>
            <Badge variant="navy">Last 6 Months</Badge>
          </CardHeader>
          <CardContent>
            <LogisticsAreaChart
              data={MONTHLY_CHART_DATA}
              dataKey="shipments"
              color="#0F2440"
              height={260}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-4 flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Subscription Quota</CardTitle>
            <Badge variant="orange">{mySub?.planName || "Professional"}</Badge>
          </CardHeader>
          <CardContent className="space-y-5 flex-1 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Monthly Utilization</span>
                <span className="font-bold text-slate-900">
                  {mySub?.shipmentsUsed ?? 0} /{" "}
                  {mySub?.shipmentLimit ?? "Unlimited"}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-orange-500 rounded-full transition-all"
                  style={{ width: `${usagePct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">
                Renews on {mySub?.renewalDate || "2027-01-01"} •{" "}
                {formatINR(mySub?.monthlyPrice ?? 4999)}/month
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <Link href="/dashboard/customer/subscriptions" className="block">
                <Button variant="primary" className="w-full" size="sm">
                  Manage Plan
                </Button>
              </Link>
              <Link href="/dashboard/customer/transport" className="block">
                <Button variant="outline" className="w-full" size="sm">
                  Book Commercial Truck
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Recent Shipments</CardTitle>
          <Link
            href="/dashboard/customer/shipments"
            className="text-xs font-semibold text-[#0F2440] hover:underline flex items-center gap-1"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Tracking #</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Courier</th>
                <th className="px-5 py-3 text-left">Speed</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-right">Track</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myShipments.slice(0, 6).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-mono font-semibold text-[#0F2440]">
                    {s.trackingNumber}
                    <p className="text-[11px] font-sans font-normal text-slate-400">
                      {formatDate(s.createdAt)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    {s.originCity} → {s.destinationCity}
                    <p className="text-xs text-slate-500">{s.weightKg} kg</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {s.courierCompanyName}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      variant={s.deliveryType === "EXPRESS" ? "orange" : "navy"}
                    >
                      {s.deliveryType}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(s.status)}>
                      {SHIPMENT_STATUS_LABELS[s.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold">
                    {formatINR(s.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      href={`/dashboard/customer/track?q=${encodeURIComponent(
                        s.trackingNumber
                      )}`}
                    >
                      <Button variant="outline" size="sm">
                        <MapPin className="w-3.5 h-3.5" />
                        Track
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
