"use client";

import React, { useState } from "react";
import { Truck, CheckCircle2, Star, Clock, MapPin } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/FormControls";
import { RazorpayCheckoutModal } from "@/components/logistics/RazorpayCheckoutModal";
import { usePlatform } from "@/context/PlatformContext";
import {
  TransportQuotation,
  VEHICLE_CATEGORIES,
  VehicleCategory,
} from "@/types/domain";
import { estimateRouteDistanceKm, RazorpayOrderResult } from "@/lib/integrations/adapters";
import { formatDate, formatINR } from "@/lib/utils";

export default function CustomerTransportBookingPage() {
  const {
    state,
    currentUser,
    createTransportRequest,
    acceptTransportQuotation,
  } = usePlatform();
  const uid = currentUser?.id ?? "usr-cust-1";
  const myBookings = state.transportBookings.filter((b) => b.customerId === uid);

  const [vehicleCategory, setVehicleCategory] =
    useState<VehicleCategory>("14 Feet Truck");
  const [originCity, setOriginCity] = useState("Mumbai");
  const [destinationCity, setDestinationCity] = useState("Pune");
  const [pickupAddress, setPickupAddress] = useState(
    "Plot 42, MIDC Central Road, Andheri East, Mumbai"
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    "Chakan Industrial Area Phase II, Pune"
  );
  const [loadDescription, setLoadDescription] = useState(
    "10 Industrial Machinery Pallets"
  );
  const [loadWeightKg, setLoadWeightKg] = useState(3200);
  const [scheduledDate, setScheduledDate] = useState("2026-12-16");
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

  const [checkoutQuote, setCheckoutQuote] =
    useState<TransportQuotation | null>(null);

  const selectedSpec = VEHICLE_CATEGORIES.find((v) => v.name === vehicleCategory)!;
  const estDistance = estimateRouteDistanceKm(originCity, destinationCity);
  const estBudget = Math.round(estDistance * selectedSpec.baseFarePerKm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createTransportRequest({
      vehicleCategory,
      originCity,
      destinationCity,
      pickupAddress,
      deliveryAddress,
      loadDescription,
      loadWeightKg,
      scheduledDate,
      budgetHint: estBudget,
    });
    setCreatedBanner(
      `Transport Request ${res.bookingReference} published to verified fleet partners!`
    );
  };

  const handleAcceptPayment = (paymentResult: RazorpayOrderResult) => {
    if (!checkoutQuote) return;
    acceptTransportQuotation(checkoutQuote.id, paymentResult);
    setCheckoutQuote(null);
  };

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Commercial Transport Booking"
      subtitle="Post vehicle load requests, compare transporter quotations, and lock verified fleet capacity"
    >
      {createdBanner && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{createdBanner}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Request Transport Vehicle</CardTitle>
            <Badge variant="orange">7 Truck Types</Badge>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Select
                label="Vehicle Category"
                value={vehicleCategory}
                onChange={(e) =>
                  setVehicleCategory(e.target.value as VehicleCategory)
                }
              >
                {VEHICLE_CATEGORIES.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} (up to {v.capacityKg} kg • {v.dimensions})
                  </option>
                ))}
              </Select>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Origin City"
                  required
                  value={originCity}
                  onChange={(e) => setOriginCity(e.target.value)}
                />
                <Input
                  label="Destination City"
                  required
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                />
              </div>

              <Input
                label="Pickup Location"
                required
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
              />
              <Input
                label="Delivery Location"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Load Weight (kg)"
                  type="number"
                  min={50}
                  max={selectedSpec.capacityKg}
                  required
                  value={loadWeightKg}
                  onChange={(e) => setLoadWeightKg(Number(e.target.value))}
                />
                <Input
                  label="Pickup Date"
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                />
              </div>

              <Textarea
                label="Cargo / Load Description"
                rows={2}
                required
                value={loadDescription}
                onChange={(e) => setLoadDescription(e.target.value)}
              />

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex justify-between">
                <span>Est. Corridor: {estDistance} km</span>
                <span>
                  Benchmark Budget:{" "}
                  <strong className="text-[#0F2440]">
                    {formatINR(estBudget)}
                  </strong>
                </span>
              </div>

              <Button type="submit" variant="accent" className="w-full" size="lg">
                <Truck className="w-4 h-4" />
                Request Transporter Quotations
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Your Transport Requests &amp; Incoming Quotations (
            {myBookings.length})
          </h2>

          {myBookings.map((booking) => {
            const quotes = state.transportQuotations.filter(
              (q) => q.transportBookingId === booking.id
            );

            return (
              <Card key={booking.id} className="overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#0F2440]">
                        {booking.bookingReference}
                      </span>
                      <Badge variant={statusBadgeVariant(booking.status)}>
                        {booking.status.replace(/_/g, " ")}
                      </Badge>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 mt-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-orange-500" />
                      {booking.originCity} → {booking.destinationCity} •{" "}
                      {booking.vehicleCategory}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {booking.loadDescription} ({booking.loadWeightKg} kg) •
                      Scheduled {formatDate(booking.scheduledDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase text-slate-400">
                      Est. Benchmark
                    </p>
                    <p className="text-base font-bold text-slate-900">
                      {formatINR(booking.budgetHint)}
                    </p>
                  </div>
                </div>

                <div className="p-5 bg-slate-50/70 space-y-3">
                  {quotes.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Published to verified fleet operators. Switch to the{" "}
                      <strong>Transporter</strong> portal to submit a live
                      quotation for this load!
                    </p>
                  ) : (
                    quotes.map((q) => (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900 text-sm">
                              {q.transporterName}
                            </p>
                            <span className="inline-flex items-center gap-0.5 text-xs text-amber-600 font-semibold">
                              <Star className="w-3.5 h-3.5" />
                              {q.transporterRating}
                            </span>
                            <Badge variant={statusBadgeVariant(q.status)}>
                              {q.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-600">
                            Vehicle:{" "}
                            <span className="font-mono">{q.vehicleReg}</span> •
                            Driver: {q.driverName} •{" "}
                            <Clock className="w-3 h-3 inline mr-0.5" />
                            {q.estimatedHours} hrs
                          </p>
                          <p className="text-xs text-slate-500">{q.notes}</p>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-lg font-extrabold text-[#0F2440]">
                              {formatINR(q.quotedAmount)}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              + {state.settings.gstRatePct}% GST
                            </p>
                          </div>
                          {q.status === "PENDING" &&
                            booking.status !== "CONFIRMED" &&
                            booking.status !== "IN_TRANSIT" && (
                              <Button
                                variant="accent"
                                size="sm"
                                onClick={() => setCheckoutQuote(q)}
                              >
                                Select &amp; Book
                              </Button>
                            )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {checkoutQuote && (
        <RazorpayCheckoutModal
          open={Boolean(checkoutQuote)}
          onClose={() => setCheckoutQuote(null)}
          amount={Math.round(
            checkoutQuote.quotedAmount * (1 + state.settings.gstRatePct / 100)
          )}
          title="Confirm Transporter Booking"
          description={`${checkoutQuote.transporterName} (${checkoutQuote.vehicleReg})`}
          onSuccess={handleAcceptPayment}
        />
      )}
    </DashboardShell>
  );
}
