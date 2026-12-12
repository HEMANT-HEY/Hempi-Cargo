"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  Package,
  Truck,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  Lock,
} from "lucide-react";
import { PublicHeader, roleDashboardPath } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { BRAND } from "@/config/brand";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { usePlatform } from "@/context/PlatformContext";
import { UserRole } from "@/types/domain";

export default function LoginPage() {
  const router = useRouter();
  const { loginDemoRole, loginWithEmail } = usePlatform();

  const [email, setEmail] = useState("ops@apexindustrial.in");
  const [password, setPassword] = useState("ShipConnect@2026");
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState("482910");
  const [error, setError] = useState<string | null>(null);

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const matched = loginWithEmail(email);
    if (!matched) {
      setError(
        "No account found for that email. Try one of the 1-click role cards or register a new business."
      );
      return;
    }
    setOtpStep(true);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim().length < 4) {
      setError("Enter the 6-digit verification OTP (demo: 482910).");
      return;
    }
    const matched = loginWithEmail(email);
    if (matched) {
      router.push(roleDashboardPath(matched.role));
    }
  };

  const handleQuickDemo = (role: UserRole) => {
    const user = loginDemoRole(role);
    if (user) {
      router.push(roleDashboardPath(user.role));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid lg:grid-cols-12 gap-8 items-start w-full">
        <div className="lg:col-span-6">
          <Card className="p-7 space-y-6">
            <div className="space-y-3">
              <BrandLogo heightClass="h-10" />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F26500]">
                  Dummy Auth + OTP Preview (API-Ready)
                </span>
                <h1 className="text-2xl font-bold text-[#082447] mt-1">
                  Sign in to {BRAND.name}
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  {BRAND.tagline} — Use demo credentials below or switch roles in
                  1 click before connecting your live API.
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            )}

            {!otpStep ? (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <Input
                  label="Work Email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  label="Password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button type="submit" variant="primary" size="lg" className="w-full">
                  <Lock className="w-4 h-4" />
                  Continue to OTP Verification
                </Button>
              </form>
            ) : (
              <form onSubmit={handleOtpVerify} className="space-y-4">
                <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                  A 6-digit OTP has been sent to <strong>{email}</strong> (demo
                  code prefilled: <span className="font-mono font-bold">482910</span>).
                </div>
                <Input
                  label="Enter 6-Digit OTP"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                />
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOtpStep(false)}
                  >
                    Back
                  </Button>
                  <Button type="submit" variant="accent" className="flex-1">
                    <KeyRound className="w-4 h-4" />
                    Verify &amp; Enter Dashboard
                  </Button>
                </div>
              </form>
            )}

            <p className="text-xs text-slate-500 text-center">
              New to {BRAND.name}?{" "}
              <Link
                href="/register"
                className="font-semibold text-[#0F2440] hover:underline"
              >
                Register your business or fleet →
              </Link>
            </p>
          </Card>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">
              Instant 1-Click Role Demo Access
            </h2>
            <p className="text-xs text-slate-500">
              Jump straight into any of the 4 role-based workspaces with live
              interactive state.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            {[
              {
                role: "BUSINESS_CUSTOMER" as const,
                title: "Business Customer",
                company: "Apex Industrial Supplies",
                email: "ops@apexindustrial.in",
                icon: Building2,
              },
              {
                role: "COURIER_PARTNER" as const,
                title: "Courier Partner",
                company: "VelocityXpress Logistics",
                email: "dispatch@velocityxpress.in",
                icon: Package,
              },
              {
                role: "TRANSPORTER" as const,
                title: "Transporter",
                company: "Bharat Freight Carriers",
                email: "fleet@bharatfreight.in",
                icon: Truck,
              },
              {
                role: "SUPER_ADMIN" as const,
                title: "Super Admin",
                company: "HempiCargo HQ (Jodhpur)",
                email: "admin@hempicargo.in",
                icon: ShieldCheck,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.role}
                  className="p-4 flex flex-col justify-between gap-3 hover:border-[#0F2440]/40 transition"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-[#0F2440]/10 text-[#0F2440]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {item.company}
                      </p>
                      <p className="text-[11px] font-mono text-slate-400 truncate">
                        {item.email}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickDemo(item.role)}
                    className="w-full"
                  >
                    Launch Portal
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Card>
              );
            })}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
