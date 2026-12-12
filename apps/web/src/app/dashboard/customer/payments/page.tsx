"use client";

import React from "react";
import { ShieldCheck, RotateCcw } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { formatDateTime, formatINR } from "@/lib/utils";

export default function CustomerPaymentsPage() {
  const { state, currentUser, requestRefund } = usePlatform();
  const uid = currentUser?.id ?? "usr-cust-1";
  const myPayments = state.payments.filter((p) => p.userId === uid);

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Payments & Transactions"
      subtitle="Razorpay transaction history, settlement status, and refund requests"
    >
      <div className="p-4 rounded-xl bg-white border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
        <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
        <span>
          PCI-DSS Compliance: HempiCargo uses Razorpay hosted tokenization and
          never stores raw card numbers or CVV values.
        </span>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Razorpay Payment ID</th>
                <th className="px-5 py-3 text-left">Booking / Plan</th>
                <th className="px-5 py-3 text-left">Method</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-right">Refund</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myPayments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-mono font-semibold text-[#0F2440]">
                      {p.razorpayPaymentId}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Order: {p.razorpayOrderId} • {formatDateTime(p.createdAt)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    {p.bookingReference || p.subscriptionName}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant="slate">{p.method}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(p.status)}>
                      {p.status.replace(/_/g, " ")}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono font-bold">
                    {formatINR(p.amount)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {p.status === "CAPTURED" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => requestRefund(p.id)}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Request Refund
                      </Button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </DashboardShell>
  );
}
