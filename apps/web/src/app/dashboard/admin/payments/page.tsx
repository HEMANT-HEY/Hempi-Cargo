"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { formatDateTime, formatINR } from "@/lib/utils";

export default function AdminPaymentsPage() {
  const { state, approveRefund } = usePlatform();

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Payments & Refund Management"
      subtitle="Audit Razorpay captures and process customer refund requests"
    >
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Razorpay ID</th>
                <th className="px-5 py-3 text-left">Customer</th>
                <th className="px-5 py-3 text-left">Reference</th>
                <th className="px-5 py-3 text-left">Method</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-mono font-bold text-[#0F2440]">
                      {p.razorpayPaymentId}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatDateTime(p.createdAt)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">{p.customerCompany}</td>
                  <td className="px-5 py-3.5 font-mono text-xs">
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
                    {p.status === "REFUND_REQUESTED" ? (
                      <Button
                        variant="accent"
                        size="sm"
                        onClick={() => approveRefund(p.id)}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve Refund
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
