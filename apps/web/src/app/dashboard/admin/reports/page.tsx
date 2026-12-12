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

const PLATFORM_REPORT_SERIES = [
  { label: "Jul", courier: 185, transport: 24 },
  { label: "Aug", courier: 224, transport: 31 },
  { label: "Sep", courier: 268, transport: 39 },
  { label: "Oct", courier: 295, transport: 42 },
  { label: "Nov", courier: 342, transport: 51 },
  { label: "Dec", courier: 410, transport: 64 },
];

export default function AdminReportsPage() {
  const { state } = usePlatform();

  const handleExportMasterCsv = () => {
    downloadCsv(
      "HempiCargo_Platform_Master_Report.csv",
      [
        "Tracking",
        "Customer",
        "Courier",
        "Origin",
        "Destination",
        "Status",
        "Total INR",
        "Commission INR",
      ],
      state.shipments.map((s) => [
        s.trackingNumber,
        s.customerCompany,
        s.courierCompanyName,
        s.originCity,
        s.destinationCity,
        SHIPMENT_STATUS_LABELS[s.status],
        s.totalAmount,
        s.commissionAmount,
      ])
    );
  };

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Marketplace Reports & Exports"
      subtitle="Cross-modal dispatch analytics and downloadable audit CSVs"
      actions={
        <Button variant="primary" size="sm" onClick={handleExportMasterCsv}>
          <Download className="w-4 h-4" />
          Download Master Ledger CSV
        </Button>
      }
    >
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Courier vs Transport Booking Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <LogisticsBarChart
              data={PLATFORM_REPORT_SERIES}
              primaryKey="courier"
              secondaryKey="transport"
              height={280}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Courier Parcel Volume Trajectory</CardTitle>
          </CardHeader>
          <CardContent>
            <LogisticsAreaChart
              data={PLATFORM_REPORT_SERIES}
              dataKey="courier"
              color="#F97316"
              height={280}
            />
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
