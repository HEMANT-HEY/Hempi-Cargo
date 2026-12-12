"use client";

import React from "react";
import { Download } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LogisticsBarChart } from "@/components/logistics/AnalyticsCharts";
import { usePlatform } from "@/context/PlatformContext";
import { downloadCsv } from "@/lib/utils";

const TRIP_METRICS = [
  { label: "Jul", trips: 18, quotes: 34 },
  { label: "Aug", trips: 22, quotes: 41 },
  { label: "Sep", trips: 25, quotes: 48 },
  { label: "Oct", trips: 23, quotes: 44 },
  { label: "Nov", trips: 29, quotes: 55 },
  { label: "Dec", trips: 31, quotes: 59 },
];

export default function TransporterReportsPage() {
  const { state, currentUser } = usePlatform();
  const transporter =
    state.transporters.find((t) => t.userId === currentUser?.id) ??
    state.transporters[0];
  const myBookings = state.transportBookings.filter(
    (b) => b.selectedTransporterId === transporter.id
  );

  const handleExport = () => {
    downloadCsv(
      "Transporter_Fleet_Report.csv",
      ["Ref", "Vehicle", "Origin", "Destination", "Weight", "Status", "Amount"],
      myBookings.map((b) => [
        b.bookingReference,
        b.vehicleCategory,
        b.originCity,
        b.destinationCity,
        b.loadWeightKg,
        b.status,
        b.acceptedAmount ?? 0,
      ])
    );
  };

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="Fleet Utilization & Reports"
      subtitle="Quotation conversion metrics and downloadable trip logs"
      actions={
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      }
    >
      <Card>
        <CardHeader>
          <CardTitle>Submitted Quotes vs Confirmed Trips</CardTitle>
        </CardHeader>
        <CardContent>
          <LogisticsBarChart
            data={TRIP_METRICS}
            primaryKey="quotes"
            secondaryKey="trips"
            height={280}
          />
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
