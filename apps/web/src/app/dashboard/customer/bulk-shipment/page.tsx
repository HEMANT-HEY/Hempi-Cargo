"use client";

import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
  Download,
  UploadCloud,
  AlertTriangle,
  CheckCircle2,
  Printer,
  FileText,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/FormControls";
import { RazorpayCheckoutModal } from "@/components/logistics/RazorpayCheckoutModal";
import { ShippingLabelModal } from "@/components/logistics/ShippingLabelModal";
import { InvoiceModal } from "@/components/logistics/InvoiceModal";
import { usePlatform } from "@/context/PlatformContext";
import { DeliveryType, InvoiceRecord, Shipment } from "@/types/domain";
import { formatINR } from "@/lib/utils";
import { RazorpayOrderResult } from "@/lib/integrations/adapters";

interface ParsedBulkRow {
  rowNumber: number;
  senderName: string;
  senderMobile: string;
  originCity: string;
  pickupAddress: string;
  receiverName: string;
  receiverMobile: string;
  destinationCity: string;
  deliveryAddress: string;
  packageType: string;
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  deliveryType: DeliveryType;
  pickupDate: string;
  errors: string[];
}

const SAMPLE_ROWS = [
  {
    senderName: "Rohan Mehta",
    senderMobile: "9820144510",
    originCity: "Mumbai",
    pickupAddress: "Plot 42 MIDC Andheri East Mumbai 400093",
    receiverName: "Mahesh Kulkarni",
    receiverMobile: "9845190876",
    destinationCity: "Bengaluru",
    deliveryAddress: "Unit 8 Peenya Industrial Area Bengaluru 560058",
    packageType: "Industrial Valves",
    weightKg: 12,
    lengthCm: 40,
    widthCm: 30,
    heightCm: 25,
    deliveryType: "EXPRESS",
    pickupDate: "2026-12-15",
  },
  {
    senderName: "Rohan Mehta",
    senderMobile: "9820144510",
    originCity: "Mumbai",
    pickupAddress: "Plot 42 MIDC Andheri East Mumbai 400093",
    receiverName: "Senthil Kumar",
    receiverMobile: "9840071234",
    destinationCity: "Chennai",
    deliveryAddress: "48 Ambattur Estate Chennai 600058",
    packageType: "CNC Spares",
    weightKg: 18,
    lengthCm: 50,
    widthCm: 40,
    heightCm: 35,
    deliveryType: "STANDARD",
    pickupDate: "2026-12-15",
  },
  {
    senderName: "Rohan Mehta",
    senderMobile: "9820",
    originCity: "Mumbai",
    pickupAddress: "",
    receiverName: "Invalid Sample Row",
    receiverMobile: "9810267112",
    destinationCity: "Delhi",
    deliveryAddress: "Okhla Phase II New Delhi",
    packageType: "Electronics",
    weightKg: 0,
    lengthCm: 30,
    widthCm: 20,
    heightCm: 20,
    deliveryType: "EXPRESS",
    pickupDate: "2026-12-15",
  },
];

function validateRow(raw: Record<string, unknown>, idx: number): ParsedBulkRow {
  const str = (k: string) => String(raw[k] ?? "").trim();
  const num = (k: string) => Number(raw[k] ?? 0);

  const senderName = str("senderName");
  const senderMobile = str("senderMobile");
  const originCity = str("originCity");
  const pickupAddress = str("pickupAddress");
  const receiverName = str("receiverName");
  const receiverMobile = str("receiverMobile");
  const destinationCity = str("destinationCity");
  const deliveryAddress = str("deliveryAddress");
  const packageType = str("packageType") || "General Cargo";
  const weightKg = num("weightKg");
  const lengthCm = num("lengthCm") || 30;
  const widthCm = num("widthCm") || 30;
  const heightCm = num("heightCm") || 20;
  const rawSpeed = str("deliveryType").toUpperCase();
  const deliveryType: DeliveryType =
    rawSpeed === "EXPRESS" ? "EXPRESS" : "STANDARD";
  const pickupDate = str("pickupDate") || "2026-12-15";

  const errors: string[] = [];
  if (!senderName) errors.push("Missing senderName");
  if (senderMobile.replace(/\D/g, "").length < 10)
    errors.push("Invalid senderMobile");
  if (!originCity) errors.push("Missing originCity");
  if (!pickupAddress) errors.push("Missing pickupAddress");
  if (!receiverName) errors.push("Missing receiverName");
  if (receiverMobile.replace(/\D/g, "").length < 10)
    errors.push("Invalid receiverMobile");
  if (!destinationCity) errors.push("Missing destinationCity");
  if (!deliveryAddress) errors.push("Missing deliveryAddress");
  if (!(weightKg > 0)) errors.push("weightKg must be > 0");
  if (rawSpeed && rawSpeed !== "STANDARD" && rawSpeed !== "EXPRESS")
    errors.push("deliveryType must be STANDARD or EXPRESS");

  return {
    rowNumber: idx + 1,
    senderName,
    senderMobile,
    originCity,
    pickupAddress,
    receiverName,
    receiverMobile,
    destinationCity,
    deliveryAddress,
    packageType,
    weightKg,
    lengthCm,
    widthCm,
    heightCm,
    deliveryType,
    pickupDate,
    errors,
  };
}

export default function BulkShipmentPage() {
  const { state, createBulkShipments } = usePlatform();
  const verifiedCouriers = state.courierPartners.filter(
    (p) => p.verificationStatus === "VERIFIED"
  );

  const [courierId, setCourierId] = useState(verifiedCouriers[0]?.id || "cour-1");
  const [rows, setRows] = useState<ParsedBulkRow[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [bookedBatch, setBookedBatch] = useState<Shipment[] | null>(null);
  const [labelShipment, setLabelShipment] = useState<Shipment | null>(null);
  const [invoiceModal, setInvoiceModal] = useState<InvoiceRecord | null>(null);

  const validRows = rows.filter((r) => r.errors.length === 0);
  const invalidRows = rows.filter((r) => r.errors.length > 0);

  const estimatedTotal = validRows.reduce((sum, r) => {
    const rate =
      state.courierRates.find(
        (cr) =>
          cr.courierPartnerId === courierId && cr.deliveryType === r.deliveryType
      ) ?? state.courierRates[0];
    const base = rate.baseRate + r.weightKg * rate.perKgRate;
    return sum + Math.round(base * (1 + state.settings.gstRatePct / 100));
  }, 0);

  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet(SAMPLE_ROWS);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Shipments");
    XLSX.writeFile(wb, "HempiCargo_Bulk_Template.xlsx");
  };

  const handleLoadSampleIntoPreview = () => {
    setFileName("HempiCargo_Demo_Manifest.xlsx");
    setRows(SAMPLE_ROWS.map((r, i) => validateRow(r, i)));
    setBookedBatch(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setBookedBatch(null);
    const buffer = await file.arrayBuffer();
    const wb = XLSX.read(buffer);
    const sheet = wb.Sheets[wb.SheetNames[0]];
    const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
    setRows(json.map((r, i) => validateRow(r, i)));
  };

  const handleConfirmBulk = (paymentResult: RazorpayOrderResult) => {
    const created = createBulkShipments(
      validRows.map((r) => ({
        pickupAddress: r.pickupAddress,
        deliveryAddress: r.deliveryAddress,
        originCity: r.originCity,
        destinationCity: r.destinationCity,
        senderName: r.senderName,
        senderMobile: r.senderMobile,
        receiverName: r.receiverName,
        receiverMobile: r.receiverMobile,
        packageType: r.packageType,
        weightKg: r.weightKg,
        lengthCm: r.lengthCm,
        widthCm: r.widthCm,
        heightCm: r.heightCm,
        deliveryType: r.deliveryType,
        pickupDate: r.pickupDate,
      })),
      courierId,
      paymentResult
    );
    setCheckoutOpen(false);
    setBookedBatch(created);
  };

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Bulk Shipment Upload"
      subtitle="Upload Excel or CSV manifests, validate invalid rows, confirm bulk bookings, and download labels & invoices"
      actions={
        <Button variant="outline" size="sm" onClick={handleDownloadTemplate}>
          <Download className="w-4 h-4" />
          Download Excel Template (.xlsx)
        </Button>
      }
    >
      <Card className="p-6 space-y-5">
        <div className="grid md:grid-cols-12 gap-5 items-center">
          <label className="md:col-span-8 flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100/70 cursor-pointer transition">
            <UploadCloud className="w-9 h-9 text-[#0F2440] mb-2" />
            <p className="text-sm font-semibold text-slate-900">
              {fileName ? `Loaded: ${fileName}` : "Upload Excel (.xlsx) or CSV file"}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Validates sender, receiver, mobile, addresses, weight &amp; speed
            </p>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <div className="md:col-span-4 space-y-3">
            <Select
              label="Courier Partner for Manifest"
              value={courierId}
              onChange={(e) => setCourierId(e.target.value)}
            >
              {verifiedCouriers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.companyName} ({p.slaScore}% SLA)
                </option>
              ))}
            </Select>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleLoadSampleIntoPreview}
            >
              Load Sample Manifest Preview (incl. 1 invalid row)
            </Button>
          </div>
        </div>
      </Card>

      {rows.length > 0 && !bookedBatch && (
        <>
          <div className="grid sm:grid-cols-3 gap-4">
            <Card className="p-4 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              <div>
                <p className="text-xs text-slate-500">Valid Rows Ready</p>
                <p className="text-xl font-bold text-slate-900">
                  {validRows.length}
                </p>
              </div>
            </Card>
            <Card className="p-4 flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-rose-600" />
              <div>
                <p className="text-xs text-slate-500">Invalid Rows Flagged</p>
                <p className="text-xl font-bold text-rose-600">
                  {invalidRows.length}
                </p>
              </div>
            </Card>
            <Card className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">
                  Estimated Batch Total (incl. GST)
                </p>
                <p className="text-xl font-bold text-[#0F2440]">
                  {formatINR(estimatedTotal)}
                </p>
              </div>
              <Button
                variant="accent"
                disabled={validRows.length === 0}
                onClick={() => setCheckoutOpen(true)}
              >
                Confirm {validRows.length} Valid
              </Button>
            </Card>
          </div>

          {invalidRows.length > 0 && (
            <Card className="border-rose-200 bg-rose-50/50">
              <CardHeader className="border-rose-200">
                <CardTitle className="text-rose-900 text-sm">
                  Invalid Rows Detected ({invalidRows.length}) — Excluded from
                  Booking
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {invalidRows.map((r) => (
                  <div
                    key={r.rowNumber}
                    className="p-3 rounded-lg bg-white border border-rose-200 text-xs flex flex-wrap justify-between gap-2"
                  >
                    <span className="font-semibold text-slate-900">
                      Row #{r.rowNumber} ({r.receiverName || "Unnamed"})
                    </span>
                    <span className="text-rose-700 font-medium">
                      {r.errors.join(" • ")}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle>Shipment Manifest Preview</CardTitle>
              <Badge variant="navy">{rows.length} rows parsed</Badge>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Row</th>
                    <th className="px-4 py-3 text-left">Route</th>
                    <th className="px-4 py-3 text-left">Receiver</th>
                    <th className="px-4 py-3 text-left">Package</th>
                    <th className="px-4 py-3 text-left">Weight</th>
                    <th className="px-4 py-3 text-left">Speed</th>
                    <th className="px-4 py-3 text-left">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr
                      key={r.rowNumber}
                      className={r.errors.length ? "bg-rose-50/40" : ""}
                    >
                      <td className="px-4 py-3 font-mono">#{r.rowNumber}</td>
                      <td className="px-4 py-3">
                        {r.originCity} → {r.destinationCity}
                      </td>
                      <td className="px-4 py-3">
                        {r.receiverName} ({r.receiverMobile})
                      </td>
                      <td className="px-4 py-3">{r.packageType}</td>
                      <td className="px-4 py-3 font-mono">{r.weightKg} kg</td>
                      <td className="px-4 py-3">{r.deliveryType}</td>
                      <td className="px-4 py-3">
                        {r.errors.length === 0 ? (
                          <Badge variant="green">Valid</Badge>
                        ) : (
                          <Badge variant="red">{r.errors[0]}</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {bookedBatch && (
        <Card className="p-6 space-y-5 border-emerald-200">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Badge variant="green">Bulk Manifest Booked</Badge>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                {bookedBatch.length} Shipments Confirmed (Batch{" "}
                {bookedBatch[0]?.bulkBatchId})
              </h3>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                const inv = state.invoices.find(
                  (i) => i.bookingReference === bookedBatch[0]?.bulkBatchId
                );
                if (inv) setInvoiceModal(inv);
              }}
            >
              <FileText className="w-4 h-4" />
              Download Bulk GST Invoice
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 text-left">Tracking #</th>
                  <th className="px-4 py-2.5 text-left">Route</th>
                  <th className="px-4 py-2.5 text-left">Receiver</th>
                  <th className="px-4 py-2.5 text-right">Label</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookedBatch.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-mono font-semibold text-[#0F2440]">
                      {s.trackingNumber}
                    </td>
                    <td className="px-4 py-3">
                      {s.originCity} → {s.destinationCity}
                    </td>
                    <td className="px-4 py-3">{s.receiverName}</td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLabelShipment(s)}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Shipping Label
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <RazorpayCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        amount={estimatedTotal}
        title="Bulk Manifest Checkout"
        description={`${validRows.length} validated B2B shipments`}
        onSuccess={handleConfirmBulk}
      />

      <ShippingLabelModal
        shipment={labelShipment}
        onClose={() => setLabelShipment(null)}
      />

      <InvoiceModal
        invoice={invoiceModal}
        onClose={() => setInvoiceModal(null)}
      />
    </DashboardShell>
  );
}
