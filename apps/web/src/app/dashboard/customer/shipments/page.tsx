"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Printer, MapPin, Download } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ShippingLabelModal } from "@/components/logistics/ShippingLabelModal";
import { usePlatform } from "@/context/PlatformContext";
import { SHIPMENT_STATUS_LABELS, Shipment } from "@/types/domain";
import { downloadCsv, formatDate, formatINR } from "@/lib/utils";

export default function CustomerAllShipmentsPage() {
  const { state, currentUser } = usePlatform();
  const uid = currentUser?.id ?? "usr-cust-1";
  const myShipments = state.shipments.filter((s) => s.customerId === uid);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [labelShipment, setLabelShipment] = useState<Shipment | null>(null);

  const filtered = myShipments.filter((s) => {
    const matchQ =
      !query ||
      s.trackingNumber.toLowerCase().includes(query.toLowerCase()) ||
      s.destinationCity.toLowerCase().includes(query.toLowerCase()) ||
      s.receiverName.toLowerCase().includes(query.toLowerCase());
    const matchStatus = statusFilter === "ALL" || s.status === statusFilter;
    return matchQ && matchStatus;
  });

  const handleExport = () => {
    downloadCsv(
      "HempiCargo_My_Shipments.csv",
      ["Tracking", "Booking Ref", "Origin", "Destination", "Courier", "Weight", "Status", "Total"],
      filtered.map((s) => [
        s.trackingNumber,
        s.bookingReference,
        s.originCity,
        s.destinationCity,
        s.courierCompanyName,
        s.weightKg,
        SHIPMENT_STATUS_LABELS[s.status],
        s.totalAmount,
      ])
    );
  };

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="All Shipments"
      subtitle="Search, filter, download airway bills, and track active B2B dispatches"
      actions={
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      }
    >
      <Card className="p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by tracking #, receiver, or destination..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="ALL">All Statuses</option>
          {Object.entries(SHIPMENT_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Tracking / Ref</th>
                <th className="px-5 py-3 text-left">Route &amp; Receiver</th>
                <th className="px-5 py-3 text-left">Courier</th>
                <th className="px-5 py-3 text-left">Weight</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-mono font-bold text-[#0F2440]">
                      {s.trackingNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      {s.bookingReference} • {formatDate(s.createdAt)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-900">
                      {s.originCity} → {s.destinationCity}
                    </p>
                    <p className="text-xs text-slate-500">{s.receiverName}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">
                    {s.courierCompanyName}
                  </td>
                  <td className="px-5 py-3.5 font-mono">{s.weightKg} kg</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(s.status)}>
                      {SHIPMENT_STATUS_LABELS[s.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-semibold">
                    {formatINR(s.totalAmount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLabelShipment(s)}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Label
                      </Button>
                      <Link
                        href={`/dashboard/customer/track?q=${encodeURIComponent(
                          s.trackingNumber
                        )}`}
                      >
                        <Button variant="primary" size="sm">
                          <MapPin className="w-3.5 h-3.5" />
                          Track
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ShippingLabelModal
        shipment={labelShipment}
        onClose={() => setLabelShipment(null)}
      />
    </DashboardShell>
  );
}
