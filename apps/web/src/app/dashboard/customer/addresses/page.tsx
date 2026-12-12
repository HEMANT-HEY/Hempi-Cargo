"use client";

import React, { useState } from "react";
import { MapPin, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";

export default function CustomerAddressesPage() {
  const {
    state,
    currentUser,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    updateCurrentUserProfile,
  } = usePlatform();

  const uid = currentUser?.id ?? "usr-cust-1";
  const myAddresses = state.addresses.filter((a) => a.userId === uid);

  const [label, setLabel] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");

  const [companyName, setCompanyName] = useState(
    currentUser?.companyName || ""
  );
  const [gstNumber, setGstNumber] = useState(currentUser?.gstNumber || "");
  const [profileSaved, setProfileSaved] = useState(false);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    addAddress({
      label,
      contactName,
      contactPhone,
      addressLine,
      city,
      state: stateName,
      pincode,
      isDefault: myAddresses.length === 0,
    });
    setLabel("");
    setContactName("");
    setContactPhone("");
    setAddressLine("");
    setCity("");
    setStateName("");
    setPincode("");
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUserProfile({ companyName, gstNumber });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Saved Addresses & Business Profile"
      subtitle="Manage pickup warehouses, client drop hubs, and GST billing profile"
    >
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Warehouse &amp; Client Addresses</CardTitle>
              <Badge variant="navy">{myAddresses.length} saved</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {myAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-orange-500" />
                      <span className="font-bold text-slate-900">
                        {addr.label}
                      </span>
                      {addr.isDefault && <Badge variant="green">Default</Badge>}
                    </div>
                    <p className="text-sm text-slate-600">
                      {addr.addressLine}, {addr.city}, {addr.state} -{" "}
                      {addr.pincode}
                    </p>
                    <p className="text-xs text-slate-500">
                      {addr.contactName} • {addr.contactPhone}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!addr.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDefaultAddress(addr.id)}
                      >
                        Set Default
                      </Button>
                    )}
                    <button
                      onClick={() => deleteAddress(addr.id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Business Billing Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Legal Company Name"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                  <Input
                    label="GSTIN"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Button type="submit" variant="primary" size="sm">
                    Save Business Profile
                  </Button>
                  {profileSaved && (
                    <span className="text-xs text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                    </span>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Add New Address</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddAddress} className="space-y-3.5">
              <Input
                label="Address Label"
                required
                placeholder="e.g. Chakan Plant Gate 2"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Contact Name"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                />
                <Input
                  label="Contact Phone"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>
              <Input
                label="Street / Logistics Park"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
              />
              <div className="grid grid-cols-3 gap-3">
                <Input
                  label="City"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <Input
                  label="State"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                />
                <Input
                  label="Pincode"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                />
              </div>
              <Button type="submit" variant="accent" className="w-full">
                <Plus className="w-4 h-4" />
                Save Address
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
