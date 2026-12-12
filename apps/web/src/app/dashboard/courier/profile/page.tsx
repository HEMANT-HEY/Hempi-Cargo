"use client";

import React, { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";

export default function CourierProfilePage() {
  const { state, currentUser, updateCourierPartnerProfile } = usePlatform();
  const partner =
    state.courierPartners.find((p) => p.userId === currentUser?.id) ??
    state.courierPartners[0];

  const [companyName, setCompanyName] = useState(partner.companyName);
  const [phone, setPhone] = useState(partner.phone);
  const [gstNumber, setGstNumber] = useState(partner.gstNumber);
  const [licenseNumber, setLicenseNumber] = useState(partner.licenseNumber);
  const [locations, setLocations] = useState(
    partner.serviceLocations.join(", ")
  );
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCourierPartnerProfile(partner.id, {
      companyName,
      phone,
      gstNumber,
      licenseNumber,
      serviceLocations: locations
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <DashboardShell
      role="COURIER_PARTNER"
      title="Company Profile & Verification"
      subtitle="Manage KYC credentials, service hubs, and tracking API driver settings"
    >
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>{partner.companyName}</CardTitle>
          <Badge variant={statusBadgeVariant(partner.verificationStatus)}>
            {partner.verificationStatus}
          </Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
              <ShieldCheck className="w-5 h-5 text-[#0F2440] shrink-0" />
              <span>
                Tracking Integration Driver:{" "}
                <strong className="font-mono text-[#0F2440]">
                  {partner.trackingApiDriver}
                </strong>{" "}
                • S3 KYC Vault Ready
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Company Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              <Input
                label="Operations Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="GSTIN"
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
              />
              <Input
                label="Courier / Transport License #"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
              />
            </div>

            <Input
              label="Delivery Service Locations (comma separated cities)"
              value={locations}
              onChange={(e) => setLocations(e.target.value)}
            />

            <div className="flex items-center gap-3">
              <Button type="submit" variant="primary">
                Save Company Profile
              </Button>
              {saved && (
                <span className="text-xs text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Updated
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
