"use client";

import React from "react";
import { Printer, PackageCheck } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Shipment } from "@/types/domain";

export function ShippingLabelModal({
  shipment,
  onClose,
}: {
  shipment: Shipment | null;
  onClose: () => void;
}) {
  if (!shipment) return null;

  return (
    <Modal
      open={Boolean(shipment)}
      onClose={onClose}
      title="B2B Airway Bill & Shipping Label"
      subtitle={`Booking ${shipment.bookingReference}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-5">
        <div className="border-2 border-slate-900 rounded-xl p-5 bg-white space-y-4">
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                HempiCargo Express AWB
              </p>
              <p className="text-lg font-extrabold text-[#0F2440]">
                {shipment.courierCompanyName}
              </p>
            </div>
            <span className="px-3 py-1 bg-[#0F2440] text-white text-xs font-bold rounded">
              {shipment.deliveryType}
            </span>
          </div>

          <div className="py-2 text-center border-b border-dashed border-slate-300">
            <div className="h-10 mx-auto max-w-[260px] bg-[repeating-linear-gradient(90deg,#0f172a_0px,#0f172a_3px,#fff_3px,#fff_6px,#0f172a_6px,#0f172a_7px,#fff_7px,#fff_10px)]" />
            <p className="font-mono text-base font-bold tracking-widest mt-1.5">
              {shipment.trackingNumber}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <p className="font-bold uppercase text-slate-500 mb-1">Ship From</p>
              <p className="font-semibold text-slate-900">{shipment.senderName}</p>
              <p className="text-slate-600 mt-0.5">{shipment.pickupAddress}</p>
              <p className="font-mono text-slate-700 mt-1">{shipment.senderMobile}</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <p className="font-bold uppercase text-slate-500 mb-1">Deliver To</p>
              <p className="font-semibold text-slate-900">{shipment.receiverName}</p>
              <p className="text-slate-600 mt-0.5">{shipment.deliveryAddress}</p>
              <p className="font-mono text-slate-700 mt-1">
                {shipment.receiverMobile}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs border-t border-slate-200 pt-3">
            <div>
              <p className="text-slate-500">Weight</p>
              <p className="font-bold text-slate-900">{shipment.weightKg} kg</p>
            </div>
            <div>
              <p className="text-slate-500">Dimensions</p>
              <p className="font-bold text-slate-900">
                {shipment.lengthCm}×{shipment.widthCm}×{shipment.heightCm} cm
              </p>
            </div>
            <div>
              <p className="text-slate-500">Pickup Date</p>
              <p className="font-bold text-slate-900">{shipment.pickupDate}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 no-print">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" onClick={() => window.print()}>
            <Printer className="w-4 h-4" />
            Print Shipping Label
          </Button>
        </div>
      </div>
    </Modal>
  );
}
