"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";

export default function TransporterProfilePage() {
  const { state, currentUser, updateTransporterProfile } = usePlatform();
  const transporter =
    state.transporters.find((t) => t.userId === currentUser?.id) ??
    state.transporters[0];

  const [companyName, setCompanyName] = useState(transporter.companyName);
  const [phone, setPhone] = useState(transporter.phone);
  const [gstNumber, setGstNumber] = useState(transporter.gstNumber);
  const [permitNumber, setPermitNumber] = useState(transporter.permitNumber);
  const [regions, setRegions] = useState(
    transporter.operatingRegions.join(", ")
  );
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateTransporterProfile(transporter.id, {
      companyName,
      phone,
      gstNumber,
      permitNumber,
      operatingRegions: regions
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <DashboardShell
      role="TRANSPORTER"
      title="Transporter Company Profile"
      subtitle="Manage national transport permit, GSTIN, and operating corridors"
    >
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>{transporter.companyName}</CardTitle>
          <Badge variant={statusBadgeVariant(transporter.verificationStatus)}>
            {transporter.verificationStatus}
          </Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Transport Company Name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
              <Input
                label="Dispatch Phone"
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
                label="National Permit #"
                value={permitNumber}
                onChange={(e) => setPermitNumber(e.target.value)}
              />
            </div>
            <Input
              label="Operating Regions (comma separated)"
              value={regions}
              onChange={(e) => setRegions(e.target.value)}
            />
            <div className="flex items-center gap-3">
              <Button type="submit" variant="primary">
                Save Fleet Profile
              </Button>
              {saved && (
                <span className="text-xs text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Saved
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
