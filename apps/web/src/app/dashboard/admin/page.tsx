"use client";

import React from "react";
import Link from "next/link";
import {
  IndianRupee,
  Package,
  Users,
  Percent,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { StatCard } from "@/components/ui/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  LogisticsAreaChart,
  LogisticsBarChart,
} from "@/components/logistics/AnalyticsCharts";
import { usePlatform } from "@/context/PlatformContext";
import { formatINR } from "@/lib/utils";

const ADMIN_GMV_TREND = [
  { label: "Jul", gmv: 420000, commission: 31500 },
  { label: "Aug", gmv: 510000, commission: 38200 },
  { label: "Sep", gmv: 590000, commission: 44100 },
  { label: "Oct", gmv: 640000, commission: 49000 },
  { label: "Nov", gmv: 760000, commission: 58900 },
  { label: "Dec", gmv: 890000, commission: 68400 },
];

export default function AdminDashboardPage() {
  const { state } = usePlatform();

  const totalGmv = state.payments
    .filter((p) => p.status === "CAPTURED")
    .reduce((sum, p) => sum + p.amount, 0);
  const totalCommissions = state.shipments.reduce(
    (sum, s) => sum + s.commissionAmount,
    0
  );
  const pendingCouriers = state.courierPartners.filter(
    (p) => p.verificationStatus === "PENDING"
  ).length;
  const openTickets = state.supportTickets.filter(
    (t) => t.status !== "RESOLVED"
  ).length;

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Platform Control Analytics"
      subtitle="Marketplace GMV, commission revenue, partner approvals, and operational SLA oversight"
    >
      {(pendingCouriers > 0 || openTickets > 0) && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-900">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              <strong>Action Required:</strong> {pendingCouriers} courier
              partner verification(s) pending &amp; {openTickets} open dispute/support
              ticket(s).
            </span>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard/admin/couriers">
              <Button variant="outline" size="sm">
                Review Partners
              </Button>
            </Link>
            <Link href="/dashboard/admin/settings">
              <Button variant="primary" size="sm">
                Disputes Queue
              </Button>
            </Link>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Captured Marketplace GMV"
          value={formatINR(totalGmv)}
          trend="+17.4%"
          subtitle="Razorpay settled"
          icon={IndianRupee}
          accent="navy"
        />
        <StatCard
          title="Shipment Commissions"
          value={formatINR(totalCommissions)}
          subtitle={`Courier ${state.settings.courierCommissionPct}% • Truck ${state.settings.transportCommissionPct}%`}
          icon={Percent}
          accent="orange"
        />
        <StatCard
          title="Total Shipments"
          value={state.shipments.length}
          subtitle={`${state.transportBookings.length} truck bookings`}
          icon={Package}
          accent="emerald"
        />
        <StatCard
          title="Registered Accounts"
          value={state.users.length}
          subtitle={`${state.courierPartners.length} couriers • ${state.transporters.length} fleets`}
          icon={Users}
          accent="slate"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Platform GMV Growth (INR)</CardTitle>
            <Badge variant="navy">6-Month Trajectory</Badge>
          </CardHeader>
          <CardContent>
            <LogisticsAreaChart
              data={ADMIN_GMV_TREND}
              dataKey="gmv"
              color="#0F2440"
              height={260}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Monthly Commission Revenue (INR)</CardTitle>
            <Badge variant="orange">Take Rate</Badge>
          </CardHeader>
          <CardContent>
            <LogisticsBarChart
              data={ADMIN_GMV_TREND}
              primaryKey="commission"
              height={260}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          {
            title: "Manage Commissions",
            desc: "Adjust courier & transport take-rates globally.",
            href: "/dashboard/admin/commissions",
          },
          {
            title: "Edit Subscription Plans",
            desc: "Update Basic, Professional & Enterprise pricing.",
            href: "/dashboard/admin/subscriptions",
          },
          {
            title: "Payments & Refunds",
            desc: "Inspect Razorpay settlements and approve refunds.",
            href: "/dashboard/admin/payments",
          },
        ].map((box) => (
          <Card key={box.title} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900">{box.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{box.desc}</p>
            </div>
            <Link href={box.href}>
              <Button variant="outline" size="sm" className="w-full">
                Open Module <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
