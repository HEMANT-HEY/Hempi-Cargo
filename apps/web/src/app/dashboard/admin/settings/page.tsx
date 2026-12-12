"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { VEHICLE_CATEGORIES } from "@/types/domain";
import { integrationConfig } from "@/lib/integrations/adapters";

export default function AdminSettingsPage() {
  const { state, updatePlatformSettings, resolveSupportTicket } = usePlatform();

  const [gstRate, setGstRate] = useState(state.settings.gstRatePct);
  const [supportEmail, setSupportEmail] = useState(state.settings.supportEmail);
  const [supportPhone, setSupportPhone] = useState(state.settings.supportPhone);
  const [categoriesText, setCategoriesText] = useState(
    state.settings.serviceCategories.join(", ")
  );
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformSettings({
      gstRatePct: gstRate,
      supportEmail,
      supportPhone,
      serviceCategories: categoriesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <DashboardShell
      role="SUPER_ADMIN"
      title="Platform Settings, Categories & Disputes"
      subtitle="Manage tax rules, service & vehicle categories, API integration status, and support disputes"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Tax, Categories &amp; Support Config</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="GST Rate (%)"
                type="number"
                value={gstRate}
                onChange={(e) => setGstRate(Number(e.target.value))}
              />
              <Input
                label="Service Categories (comma separated)"
                value={categoriesText}
                onChange={(e) => setCategoriesText(e.target.value)}
              />
              <Input
                label="Support Email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
              />
              <Input
                label="Support Phone"
                value={supportPhone}
                onChange={(e) => setSupportPhone(e.target.value)}
              />
              <Button type="submit" variant="primary" className="w-full">
                Save Platform Settings
              </Button>
              {saved && (
                <p className="text-xs text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Settings updated
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Support &amp; Disputes Queue</CardTitle>
              <Badge variant="orange">
                {state.supportTickets.length} tickets
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {state.supportTickets.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0F2440]">
                        {t.ticketCode}
                      </span>
                      <Badge variant={statusBadgeVariant(t.status)}>
                        {t.status}
                      </Badge>
                      <Badge variant="slate">{t.category}</Badge>
                    </div>
                    <p className="font-semibold text-sm text-slate-900">
                      {t.subject}
                    </p>
                    <p className="text-xs text-slate-500">
                      {t.companyName} — {t.description}
                    </p>
                  </div>
                  {t.status !== "RESOLVED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        resolveSupportTicket(
                          t.id,
                          "RESOLVED",
                          "Resolved by Super Admin Operations Desk"
                        )
                      }
                    >
                      Mark Resolved
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Vehicle Categories &amp; Modular Integrations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {VEHICLE_CATEGORIES.map((v) => (
                  <Badge key={v.name} variant="navy">
                    {v.name} ({v.capacityKg} kg)
                  </Badge>
                ))}
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5">
                <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Modular API &amp; Env Integration Status
                </p>
                <p>
                  • Razorpay Key: <span className="font-mono">{integrationConfig.razorpayKeyId}</span>
                </p>
                <p>
                  • Backend REST Endpoint:{" "}
                  <span className="font-mono">{integrationConfig.apiBaseUrl}</span>
                </p>
                <p>
                  • Google Maps / FCM / AWS S3: Modular adapters active (configure
                  via <span className="font-mono">.env</span>)
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
