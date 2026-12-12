"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";

export default function AdminTransportersPage() {
  const { state, updateTransporterVerification } = usePlatform();

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Transporter & Fleet Management"
      subtitle="Approve commercial fleet owners, verify national permits, and inspect registered trucks"
    >
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Transporter</th>
                <th className="px-5 py-3 text-left">GST / Permit</th>
                <th className="px-5 py-3 text-left">Fleet &amp; Drivers</th>
                <th className="px-5 py-3 text-left">Operating Regions</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.transporters.map((t) => {
                const trucks = state.vehicles.filter(
                  (v) => v.transporterId === t.id
                ).length;
                const drivers = state.drivers.filter(
                  (d) => d.transporterId === t.id
                ).length;
                return (
                  <tr key={t.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{t.companyName}</p>
                      <p className="text-xs text-slate-500">
                        {t.contactName} • {t.phone}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      <p>{t.gstNumber}</p>
                      <p className="text-slate-400">{t.permitNumber}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <strong>{trucks}</strong> trucks •{" "}
                      <strong>{drivers}</strong> drivers
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs">
                      {t.operatingRegions.join(", ")}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={statusBadgeVariant(t.verificationStatus)}>
                        {t.verificationStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-2">
                        {t.verificationStatus !== "VERIFIED" && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              updateTransporterVerification(t.id, "VERIFIED")
                            }
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve
                          </Button>
                        )}
                        {t.verificationStatus !== "REJECTED" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateTransporterVerification(t.id, "REJECTED")
                            }
                          >
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                            Suspend
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </DashboardShell>
  );
}
