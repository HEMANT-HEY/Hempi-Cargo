"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";

export default function AdminCouriersPage() {
  const { state, updateCourierVerification } = usePlatform();

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Courier Partner Management"
      subtitle="Verify courier KYC licenses, monitor SLA scores, and approve partners for live rate comparison"
    >
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Courier Company</th>
                <th className="px-5 py-3 text-left">GST / License</th>
                <th className="px-5 py-3 text-left">Service Hubs</th>
                <th className="px-5 py-3 text-left">SLA &amp; Rating</th>
                <th className="px-5 py-3 text-left">Verification</th>
                <th className="px-5 py-3 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.courierPartners.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-slate-900">{p.companyName}</p>
                    <p className="text-xs text-slate-500">
                      {p.contactName} • {p.email}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">
                    <p>{p.gstNumber}</p>
                    <p className="text-slate-400">{p.licenseNumber}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs">
                    {p.serviceLocations.join(", ")}
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <span className="font-semibold text-emerald-700">
                      {p.slaScore}% SLA
                    </span>{" "}
                    • {p.rating}★
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(p.verificationStatus)}>
                      {p.verificationStatus}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      {p.verificationStatus !== "VERIFIED" && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            updateCourierVerification(p.id, "VERIFIED")
                          }
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve
                        </Button>
                      )}
                      {p.verificationStatus !== "REJECTED" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateCourierVerification(p.id, "REJECTED")
                          }
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          Suspend
                        </Button>
                      )}
                    </div>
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
