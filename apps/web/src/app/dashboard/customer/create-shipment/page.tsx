"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Package,
  ArrowRight,
  Star,
  Clock,
  Printer,
  ShieldCheck,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormControls";
import { RazorpayCheckoutModal } from "@/components/logistics/RazorpayCheckoutModal";
import { ShippingLabelModal } from "@/components/logistics/ShippingLabelModal";
import { RateQuoteOption, usePlatform } from "@/context/PlatformContext";
import { DeliveryType, Shipment } from "@/types/domain";
import {
  calculateChargeableWeight,
  calculateVolumetricWeight,
  formatINR,
} from "@/lib/utils";
import { RazorpayOrderResult } from "@/lib/integrations/adapters";

function CreateShipmentContent() {
  const searchParams = useSearchParams();
  const { state, currentUser, calculateQuotes, createShipmentBooking } =
    usePlatform();
  const uid = currentUser?.id ?? "usr-cust-1";
  const myAddresses = state.addresses.filter((a) => a.userId === uid);

  const [pickupAddress, setPickupAddress] = useState(
    myAddresses[0]?.addressLine
      ? `${myAddresses[0].addressLine}, ${myAddresses[0].city} ${myAddresses[0].pincode}`
      : "Plot 42, MIDC Central Road, Andheri East, Mumbai 400093"
  );
  const [originCity, setOriginCity] = useState(myAddresses[0]?.city || "Mumbai");
  const [deliveryAddress, setDeliveryAddress] = useState(
    "Unit 8, 3rd Phase Peenya Industrial Area, Bengaluru 560058"
  );
  const [destinationCity, setDestinationCity] = useState("Bengaluru");

  const [senderName, setSenderName] = useState(
    currentUser?.fullName || "Rohan Mehta"
  );
  const [senderMobile, setSenderMobile] = useState(
    currentUser?.phone || "+91 98201 44510"
  );
  const [receiverName, setReceiverName] = useState("Mahesh Kulkarni");
  const [receiverMobile, setReceiverMobile] = useState("+91 98451 90876");

  const [packageType, setPackageType] = useState("Industrial Components");
  const [weightKg, setWeightKg] = useState(14);
  const [lengthCm, setLengthCm] = useState(45);
  const [widthCm, setWidthCm] = useState(35);
  const [heightCm, setHeightCm] = useState(30);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>(
    (searchParams.get("speed") as DeliveryType) || "EXPRESS"
  );
  const [pickupDate, setPickupDate] = useState("2026-12-14");

  const [quotes, setQuotes] = useState<RateQuoteOption[] | null>(null);
  const [selectedQuote, setSelectedQuote] = useState<RateQuoteOption | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmedShipment, setConfirmedShipment] = useState<Shipment | null>(
    null
  );
  const [labelShipment, setLabelShipment] = useState<Shipment | null>(null);

  const volWeight = calculateVolumetricWeight(lengthCm, widthCm, heightCm);
  const chargeableWeight = calculateChargeableWeight(
    weightKg,
    lengthCm,
    widthCm,
    heightCm
  );

  const handleFindRates = (e: React.FormEvent) => {
    e.preventDefault();
    const list = calculateQuotes({
      weightKg,
      lengthCm,
      widthCm,
      heightCm,
      deliveryType,
    });
    setQuotes(list);
    setSelectedQuote(list[0] ?? null);
  };

  const handlePaymentSuccess = (paymentResult: RazorpayOrderResult) => {
    if (!selectedQuote) return;
    const created = createShipmentBooking({
      pickupAddress,
      deliveryAddress,
      originCity,
      destinationCity,
      senderName,
      senderMobile,
      receiverName,
      receiverMobile,
      packageType,
      weightKg: chargeableWeight,
      lengthCm,
      widthCm,
      heightCm,
      deliveryType,
      pickupDate,
      courierPartnerId: selectedQuote.courierPartnerId,
      estimatedCost: selectedQuote.baseAmount,
      paymentResult,
    });
    setCheckoutOpen(false);
    setConfirmedShipment(created);
  };

  if (confirmedShipment) {
    return (
      <Card className="p-8 max-w-2xl mx-auto text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div>
          <Badge variant="green">Booking Confirmed &amp; Paid</Badge>
          <h2 className="text-2xl font-bold text-slate-900 mt-2">
            Shipment Dispatched to {confirmedShipment.courierCompanyName}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Tracking Number:{" "}
            <span className="font-mono font-bold text-[#0F2440]">
              {confirmedShipment.trackingNumber}
            </span>{" "}
            • Ref: {confirmedShipment.bookingReference}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left text-sm grid sm:grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-slate-500">Origin → Destination</p>
            <p className="font-semibold text-slate-900">
              {confirmedShipment.originCity} → {confirmedShipment.destinationCity}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Paid (incl. GST)</p>
            <p className="font-semibold text-[#0F2440]">
              {formatINR(confirmedShipment.totalAmount)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Button
            variant="primary"
            onClick={() => setLabelShipment(confirmedShipment)}
          >
            <Printer className="w-4 h-4" />
            Print Shipping Label
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setConfirmedShipment(null);
              setQuotes(null);
            }}
          >
            Book Another Shipment
          </Button>
        </div>

        <ShippingLabelModal
          shipment={labelShipment}
          onClose={() => setLabelShipment(null)}
        />
      </Card>
    );
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle>Shipment Booking Details</CardTitle>
          <Badge variant="navy">Step 1 of 2</Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleFindRates} className="space-y-5">
            {myAddresses.length > 0 && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                  Quick-Fill Pickup Address
                </label>
                <div className="flex flex-wrap gap-2">
                  {myAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setPickupAddress(
                          `${addr.addressLine}, ${addr.city} ${addr.pincode}`
                        );
                        setOriginCity(addr.city);
                        setSenderName(addr.contactName);
                        setSenderMobile(addr.contactPhone);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700"
                    >
                      {addr.label} ({addr.city})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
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
              label="Pickup Address"
              required
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
            />
            <Input
              label="Delivery Address"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
            />

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Sender Name"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
              />
              <Input
                label="Sender Mobile"
                required
                value={senderMobile}
                onChange={(e) => setSenderMobile(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Receiver Name"
                required
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
              />
              <Input
                label="Receiver Mobile"
                required
                value={receiverMobile}
                onChange={(e) => setReceiverMobile(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <Select
                label="Package Type"
                value={packageType}
                onChange={(e) => setPackageType(e.target.value)}
              >
                <option>Industrial Components</option>
                <option>Electronics &amp; IT Hardware</option>
                <option>Pharma &amp; Cold-Chain</option>
                <option>Textiles &amp; Apparel</option>
                <option>Documents &amp; Legal</option>
                <option>FMCG Carton</option>
              </Select>
              <Select
                label="Delivery Type"
                value={deliveryType}
                onChange={(e) =>
                  setDeliveryType(e.target.value as DeliveryType)
                }
              >
                <option value="EXPRESS">Express (Priority)</option>
                <option value="STANDARD">Standard (Surface)</option>
              </Select>
              <Input
                label="Pickup Date"
                type="date"
                required
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Input
                label="Weight (kg)"
                type="number"
                step="0.5"
                min={0.5}
                required
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
              />
              <Input
                label="Length (cm)"
                type="number"
                min={1}
                required
                value={lengthCm}
                onChange={(e) => setLengthCm(Number(e.target.value))}
              />
              <Input
                label="Width (cm)"
                type="number"
                min={1}
                required
                value={widthCm}
                onChange={(e) => setWidthCm(Number(e.target.value))}
              />
              <Input
                label="Height (cm)"
                type="number"
                min={1}
                required
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
              />
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap justify-between gap-2 text-xs text-slate-600">
              <span>
                Volumetric Weight (L×W×H / 5000):{" "}
                <strong>{volWeight} kg</strong>
              </span>
              <span>
                Chargeable Weight:{" "}
                <strong className="text-[#0F2440]">
                  {chargeableWeight} kg
                </strong>
              </span>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full">
              Compare Available Courier Rates
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5">
        <CardHeader>
          <CardTitle>Available Courier Providers</CardTitle>
          <Badge variant="orange">Step 2 of 2</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          {!quotes ? (
            <div className="py-12 text-center space-y-2 text-slate-500">
              <Package className="w-9 h-9 mx-auto text-slate-400" />
              <p className="text-sm font-medium text-slate-700">
                Submit package details to compare live tariffs
              </p>
              <p className="text-xs">
                Quotes reflect verified courier rate slabs and platform GST rules.
              </p>
            </div>
          ) : quotes.length === 0 ? (
            <p className="text-sm text-slate-600 py-8 text-center">
              No courier slabs match {chargeableWeight} kg for {deliveryType}.
              Try adjusting weight or switching delivery speed.
            </p>
          ) : (
            <div className="space-y-3">
              {quotes.map((q) => {
                const isSelected = selectedQuote?.rateId === q.rateId;
                return (
                  <button
                    key={q.rateId}
                    type="button"
                    onClick={() => setSelectedQuote(q)}
                    className={`w-full text-left p-4 rounded-xl border transition ${
                      isSelected
                        ? "border-[#0F2440] bg-[#0F2440]/5 ring-1 ring-[#0F2440]"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-900">
                          {q.courierName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {q.zoneName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-extrabold text-[#0F2440]">
                          {formatINR(q.totalAmount)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Base {formatINR(q.baseAmount)} + GST
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-orange-500" />
                        {q.estimatedDays} day(s)
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        {q.rating}
                      </span>
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        {q.slaScore}% SLA
                      </span>
                    </div>
                  </button>
                );
              })}

              {selectedQuote && (
                <Button
                  variant="accent"
                  size="lg"
                  className="w-full mt-2"
                  onClick={() => setCheckoutOpen(true)}
                >
                  Confirm &amp; Pay {formatINR(selectedQuote.totalAmount)}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedQuote && (
        <RazorpayCheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          amount={selectedQuote.totalAmount}
          title="Shipment Booking Checkout"
          description={`${selectedQuote.courierName} (${deliveryType}) • ${originCity} → ${destinationCity}`}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}

export default function CreateShipmentPage() {
  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Create Shipment"
      subtitle="Enter parcel specifications, compare live courier tariffs, and book with Razorpay"
    >
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <CreateShipmentContent />
      </Suspense>
    </DashboardShell>
  );
}
