"use client";

import React, { useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { SHIPMENT_STATUS_LABELS, Shipment, ShipmentStatus } from "@/types/domain";
import { formatINR } from "@/lib/utils";

const ALL_STATUSES: ShipmentStatus[] = [
  "PICKUP_SCHEDULED",
  "PICKED_UP",
  "IN_TRANSIT",
  "ARRIVED_AT_HUB",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "DELIVERY_FAILED",
  "RETURNED",
];

export default function CourierShipmentsPage() {
  const { state, currentUser, updateShipmentStatus } = usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];

  const myShipments = state.shipments.filter(
    (s) => s.courierPartnerId === partner.id
  );

  const [editing, setEditing] = useState<Shipment | null>(null);
  const [nextStatus, setNextStatus] = useState<ShipmentStatus>("IN_TRANSIT");
  const [location, setLocation] = useState("Mumbai Gateway Hub");
  const [remarks, setRemarks] = useState("Processed at sorting facility");

  const handleSaveStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateShipmentStatus(editing.id, nextStatus, location, remarks);
    setEditing(null);
  };

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="Accepted Shipments"
      subtitle="Update real-time shipment milestones across all 9 tracking stages"
    >
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Tracking #</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-left">Route</th>
                <th className="px-5 py-3 text-left">Weight</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Payout</th>
                <th className="px-5 py-3 text-right">Update</th>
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
                  <td className="px-5 py-3.5 font-mono">{s.weightKg} kg</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(s.status)}>
                      {SHIPMENT_STATUS_LABELS[s.status]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono">
                    {formatINR(s.estimatedCost - s.commissionAmount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(s);
                        setNextStatus(s.status);
                        setLocation(`${s.destinationCity} Hub`);
                      }}
                    >
                      Update Status
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Update Milestone • ${editing?.trackingNumber}`}
      >
        <form onSubmit={handleSaveStatus} className="space-y-4">
          <Select
            label="Shipment Status"
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value as ShipmentStatus)}
          >
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {SHIPMENT_STATUS_LABELS[st]}
              </option>
            ))}
          </Select>
          <Input
            label="Hub / Checkpoint Location"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <Input
            label="Courier Remarks"
            required
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditing(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Push Tracking Update
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
