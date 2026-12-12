"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";
import { PublicHeader, roleDashboardPath } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { BRAND } from "@/config/brand";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { UserRole } from "@/types/domain";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { registerUser } = usePlatform();

  const initialRole =
    (searchParams.get("role") as UserRole) || "BUSINESS_CUSTOMER";

  const [role, setRole] = useState<UserRole>(
    ["BUSINESS_CUSTOMER", "COURIER_PARTNER", "TRANSPORTER"].includes(initialRole)
      ? initialRole
      : "BUSINESS_CUSTOMER"
  );
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [stateName, setStateName] = useState("Maharashtra");
  const [serviceAreas, setServiceAreas] = useState("Mumbai, Pune, Bengaluru");
  const [password, setPassword] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState("739201");

  const handleStepOne = (e: React.FormEvent) => {
    e.preventDefault();
    setOtpStep(true);
  };

  const handleCompleteRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    const user = registerUser({
      fullName,
      companyName,
      email,
      phone,
      role,
      gstNumber,
      city,
      state: stateName,
      serviceAreas: serviceAreas
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    });
    router.push(roleDashboardPath(user.role));
  };

  return (
    <Card className="p-7 max-w-2xl mx-auto w-full space-y-6">
      <div className="space-y-3">
        <BrandLogo heightClass="h-10" />
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F26500]">
            Dummy Sign-Up &amp; OTP Verification (API-Ready)
          </span>
          <h1 className="text-2xl font-bold text-[#082447] mt-1">
            Create Your {BRAND.name} Account
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {BRAND.tagline} — Register as a Business Shipper, Courier Partner,
            or Fleet Transporter.
          </p>
        </div>
      </div>

      {/* Role Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {[
          {
            id: "BUSINESS_CUSTOMER" as const,
            label: "Business Customer",
            sub: "Book couriers & trucks",
          },
          {
            id: "COURIER_PARTNER" as const,
            label: "Courier Partner",
            sub: "Publish rates & deliver",
          },
          {
            id: "TRANSPORTER" as const,
            label: "Transporter",
            sub: "Quote & manage fleet",
          },
        ].map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setRole(r.id)}
            className={`p-3 rounded-xl border text-left transition ${
              role === r.id
                ? "border-[#0F2440] bg-[#0F2440]/5 ring-1 ring-[#0F2440]"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <p className="text-sm font-bold text-slate-900">{r.label}</p>
            <p className="text-xs text-slate-500">{r.sub}</p>
          </button>
        ))}
      </div>

      {!otpStep ? (
        <form onSubmit={handleStepOne} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Authorized Contact Name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Arjun Kapoor"
            />
            <Input
              label="Registered Company Name"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g. Kapoor Auto Components Pvt Ltd"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Business Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="logistics@company.in"
            />
            <Input
              label="Mobile Number (for OTP)"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98200 11223"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <Input
              label="GSTIN (Optional)"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              placeholder="27AABCK1234L1Z9"
            />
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
          </div>

          {role !== "BUSINESS_CUSTOMER" && (
            <Input
              label={
                role === "COURIER_PARTNER"
                  ? "Service Locations / Cities (comma separated)"
                  : "Operating Regions / Corridors (comma separated)"
              }
              value={serviceAreas}
              onChange={(e) => setServiceAreas(e.target.value)}
            />
          )}

          <Input
            label="Create Password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
          />

          <Button type="submit" variant="accent" size="lg" className="w-full">
            Continue &amp; Verify Mobile OTP
          </Button>
        </form>
      ) : (
        <form onSubmit={handleCompleteRegistration} className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Verification OTP sent to <strong>{phone}</strong> &amp;{" "}
              <strong>{email}</strong> (demo OTP prefilled:{" "}
              <strong className="font-mono">739201</strong>).
            </span>
          </div>
          <Input
            label="Enter 6-Digit OTP"
            required
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
          />
          {role !== "BUSINESS_CUSTOMER" && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 p-3 rounded-lg">
              Partner accounts start in <strong>Pending Verification</strong>{" "}
              until approved by Super Admin (you can still explore your partner
              dashboard immediately).
            </p>
          )}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOtpStep(false)}
            >
              Back
            </Button>
            <Button type="submit" variant="primary" className="flex-1">
              <KeyRound className="w-4 h-4" />
              Verify OTP &amp; Launch Dashboard
            </Button>
          </div>
        </form>
      )}

      <p className="text-xs text-slate-500 text-center">
        Already registered?{" "}
        <Link href="/login" className="font-semibold text-[#0F2440] hover:underline">
          Sign in here →
        </Link>
      </p>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />
      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-12">
        <Suspense
          fallback={
            <div className="text-center text-sm text-slate-500">
              Loading registration...
            </div>
          }
        >
          <RegisterFormContent />
        </Suspense>
      </main>
      <PublicFooter />
    </div>
  );
}
