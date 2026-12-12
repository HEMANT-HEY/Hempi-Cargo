"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { usePlatform } from "@/context/PlatformContext";
import { formatDate } from "@/lib/utils";

export default function AdminCustomersPage() {
  const { state, updateUserStatus } = usePlatform();
  const customers = state.users.filter((u) => u.role === "BUSINESS_CUSTOMER");

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Customer Management"
      subtitle="Manage business shipper accounts, GST profiles, and access status"
    >
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 text-left">Business &amp; Contact</th>
                <th className="px-5 py-3 text-left">GSTIN</th>
                <th className="px-5 py-3 text-left">Location</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-slate-900">{u.companyName}</p>
                    <p className="text-xs text-slate-500">
                      {u.fullName} • {u.email}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs">
                    {u.gstNumber || "Unregistered"}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {u.city}, {u.state}
                    <p className="text-[11px] text-slate-400">
                      Joined {formatDate(u.createdAt)}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={statusBadgeVariant(u.status)}>
                      {u.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updateUserStatus(
                          u.id,
                          u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE"
                        )
                      }
                    >
                      {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                    </Button>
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
