"use client";

import React, { useState } from "react";
import { MapPin, Send, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { TransportBooking } from "@/types/domain";
import { formatDate, formatINR } from "@/lib/utils";

export default function TransporterAvailableLoadsPage() {
  const { state, currentUser, submitTransportQuotation } = usePlatform();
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

  const [biddingOn, setBiddingOn] = useState<TransportBooking | null>(null);
  const [vehicleId, setVehicleId] = useState(myVehicles[0]?.id || "");
  const [driverId, setDriverId] = useState(myDrivers[0]?.id || "");
  const [quotedAmount, setQuotedAmount] = useState(9000);
  const [estimatedHours, setEstimatedHours] = useState(8);
  const [notes, setNotes] = useState("GPS-tracked truck available on schedule.");
  const [banner, setBanner] = useState<string | null>(null);

  const handleOpenBid = (b: TransportBooking) => {
    setBiddingOn(b);
    setQuotedAmount(Math.round(b.budgetHint * 0.95));
    setVehicleId(myVehicles[0]?.id || "");
    setDriverId(myDrivers[0]?.id || "");
  };

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!biddingOn) return;
    submitTransportQuotation({
      transportBookingId: biddingOn.id,
      transporterId: transporter.id,
      vehicleId,
      driverId,
      quotedAmount,
      estimatedHours,
      notes,
    });
    setBanner(
      `Quotation submitted for ${biddingOn.bookingReference} (${formatINR(
        quotedAmount
      )}). Customer can now compare and accept!`
    );
    setBiddingOn(null);
  };

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="Available Shipment Loads"
      subtitle="Submit competitive truck quotations to verified business shippers"
    >
      {banner && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {openLoads.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500">
          No open load requests at the moment. Create a Transport Booking from
          the Customer portal to bid on it here.
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {openLoads.map((b) => {
            const myExistingQuote = state.transportQuotations.find(
              (q) =>
                q.transportBookingId === b.id &&
                q.transporterId === transporter.id
            );
            return (
              <Card key={b.id} className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#0F2440]">
                      {b.bookingReference}
                    </span>
                    <Badge variant={statusBadgeVariant(b.status)}>
                      {b.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-orange-500" />
                    {b.originCity} → {b.destinationCity}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Required Vehicle: <strong>{b.vehicleCategory}</strong> •
                    Payload: <strong>{b.loadWeightKg} kg</strong>
                  </p>
                  <p className="text-xs text-slate-500">
                    {b.loadDescription} • Pickup {formatDate(b.scheduledDate)}
                  </p>
                  <p className="text-xs text-slate-500">
                    Shipper: {b.customerCompany}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase text-slate-400">
                      Customer Budget Hint
                    </p>
                    <p className="text-base font-bold text-[#0F2440]">
                      {formatINR(b.budgetHint)}
                    </p>
                  </div>
                  {myExistingQuote ? (
                    <Badge variant="green">
                      Quoted {formatINR(myExistingQuote.quotedAmount)}
                    </Badge>
                  ) : (
                    <Button
                      variant="accent"
                      size="sm"
                      onClick={() => handleOpenBid(b)}
                    >
                      <Send className="w-3.5 h-3.5" />
                      Submit Quotation
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(biddingOn)}
        onClose={() => setBiddingOn(null)}
        title={`Submit Quote • ${biddingOn?.bookingReference}`}
        subtitle={`${biddingOn?.originCity} → ${biddingOn?.destinationCity} (${biddingOn?.vehicleCategory})`}
      >
        <form onSubmit={handleSubmitQuote} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Quoted Freight (INR)"
              type="number"
              required
              min={500}
              value={quotedAmount}
              onChange={(e) => setQuotedAmount(Number(e.target.value))}
            />
            <Input
              label="Est. Transit Hours"
              type="number"
              required
              min={1}
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(Number(e.target.value))}
            />
          </div>
          <Select
            label="Assign Vehicle"
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
          >
            {myVehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registrationNumber} — {v.category} ({v.capacityKg} kg)
              </option>
            ))}
          </Select>
          <Select
            label="Assign Driver"
            value={driverId}
            onChange={(e) => setDriverId(e.target.value)}
          >
            {myDrivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.fullName} ({d.phone})
              </option>
            ))}
          </Select>
          <Textarea
            label="Fleet Notes / Inclusions"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBiddingOn(null)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="accent">
              Send Quotation
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
