"use client";

import React, { useState } from "react";
import { ShieldCheck, CreditCard, Landmark, Smartphone, Lock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";
import {
  RazorpayOrderResult,
  integrationConfig,
  processRazorpayPayment,
} from "@/lib/integrations/adapters";

export function RazorpayCheckoutModal({
  open,
  onClose,
  amount,
  title,
  description,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  amount: number;
  title: string;
  description: string;
  onSuccess: (result: RazorpayOrderResult) => void;
}) {
  const [method, setMethod] = useState<"UPI" | "NETBANKING" | "CORPORATE_CARD">(
    "UPI"
  );
  const [processing, setProcessing] = useState(false);

  const handlePay = async () => {
    setProcessing(true);
    try {
      const result = await processRazorpayPayment(amount, method);
      onSuccess(result);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Razorpay Secure B2B Checkout"
      subtitle={`Merchant Key: ${integrationConfig.razorpayKeyId}`}
      maxWidth="max-w-md"
    >
      <div className="space-y-5">
        <div className="p-4 rounded-xl bg-[#0F2440] text-white flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-300 uppercase tracking-wider">
              {title}
            </p>
            <p className="text-sm font-medium mt-0.5">{description}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-300">Payable (incl. GST)</p>
            <p className="text-xl font-bold text-orange-400">
              {formatINR(amount)}
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Select Payment Instrument
          </p>

          {[
            {
              id: "UPI" as const,
              label: "Business UPI / QR",
              sub: "Instant settlement via Razorpay UPI",
              icon: Smartphone,
            },
            {
              id: "NETBANKING" as const,
              label: "Corporate NetBanking",
              sub: "HDFC, ICICI, SBI, Axis Corporate",
              icon: Landmark,
            },
            {
              id: "CORPORATE_CARD" as const,
              label: "Tokenized Corporate Card",
              sub: "PCI-DSS hosted Vault (no raw card stored)",
              icon: CreditCard,
            },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = method === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMethod(opt.id)}
                className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition ${
                  active
                    ? "border-[#0F2440] bg-[#0F2440]/5 ring-1 ring-[#0F2440]"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div
                  className={`p-2 rounded-lg ${
                    active
                      ? "bg-[#0F2440] text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {opt.label}
                  </p>
                  <p className="text-xs text-slate-500">{opt.sub}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>
            Secured by Razorpay Checkout. HempiCargo never receives or stores raw
            card numbers or CVV credentials.
          </span>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose} disabled={processing}>
            Cancel
          </Button>
          <Button
            variant="accent"
            onClick={handlePay}
            disabled={processing}
            className="min-w-[160px]"
          >
            <Lock className="w-4 h-4" />
            {processing ? "Authorizing..." : `Pay ${formatINR(amount)}`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
