"use client";

import React from "react";
import { Download } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  LogisticsAreaChart,
  LogisticsBarChart,
} from "@/components/logistics/AnalyticsCharts";
import { usePlatform } from "@/context/PlatformContext";
import { SHIPMENT_STATUS_LABELS } from "@/types/domain";
import { downloadCsv } from "@/lib/utils";

const SLA_TREND = [
  { label: "W1", sla: 96.4, revenue: 185000 },
  { label: "W2", sla: 97.1, revenue: 212000 },
  { label: "W3", sla: 97.8, revenue: 234000 },
  { label: "W4", sla: 98.2, revenue: 268000 },
];

export default function CourierReportsPage() {
  const { state, currentUser } = usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];
  const myShipments = state.shipments.filter(
    (s) => s.courierPartnerId === partner.id
  );

  const handleExport = () => {
    downloadCsv(
      "Courier_Performance_Report.csv",
      ["Tracking", "Origin", "Destination", "Speed", "Status", "Net Earnings"],
      myShipments.map((s) => [
        s.trackingNumber,
        s.originCity,
        s.destinationCity,
        s.deliveryType,
        SHIPMENT_STATUS_LABELS[s.status],
        s.estimatedCost - s.commissionAmount,
      ])
    );
  };

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="Courier Performance Reports"
      subtitle="SLA reliability, weekly revenue growth, and exportable dispatch logs"
      actions={
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="w-4 h-4" />
          Export Report CSV
        </Button>
      }
    >
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Revenue Trend (INR)</CardTitle>
          </CardHeader>
          <CardContent>
            <LogisticsAreaChart
              data={SLA_TREND}
              dataKey="revenue"
              color="#F97316"
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>On-Time Delivery SLA %</CardTitle>
          </CardHeader>
          <CardContent>
            <LogisticsBarChart data={SLA_TREND} primaryKey="sla" />
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
