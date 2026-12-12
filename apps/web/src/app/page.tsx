"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Package,
  Truck,
  ShieldCheck,
  BarChart3,
  Clock,
  FileSpreadsheet,
  Search,
  Building2,
  MapPin,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { usePlatform } from "@/context/PlatformContext";
import { VEHICLE_CATEGORIES } from "@/types/domain";
import { formatINR } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const { state, calculateQuotes, loginDemoRole } = usePlatform();
  const [trackingQuery, setTrackingQuery] = useState("SHP84920144");
  const [calcWeight, setCalcWeight] = useState(15);
  const [calcType, setCalcType] = useState<"STANDARD" | "EXPRESS">("EXPRESS");

  const sampleQuotes = calculateQuotes({
    weightKg: calcWeight,
    lengthCm: 40,
    widthCm: 35,
    heightCm: 30,
    deliveryType: calcType,
  });

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/track?q=${encodeURIComponent(trackingQuery.trim())}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      {/* Hero Section */}
      <section className="bg-[#082447] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-white shadow-md">
              <BrandLogo heightClass="h-9 sm:h-10" />
              <span className="hidden sm:inline-block h-6 w-px bg-slate-200" />
              <span className="hidden sm:inline-block text-xs font-bold uppercase tracking-wider text-[#082447]">
                {BRAND.address}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-orange-300">
              <ShieldCheck className="w-4 h-4 text-[#F26500]" />
              {BRAND.tagline} • B2B Courier &amp; Commercial Fleet Marketplace
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
              <span className="text-[#F26500]">{BRAND.tagline}</span>{" "}
              Unified B2B Couriers, Bulk Dispatches &amp; Freight Trucks.
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Compare verified courier rates, upload bulk Excel/CSV manifests,
              collect competitive transporter quotations, track every milestone,
              and automate GST invoicing from a single SaaS command center.
            </p>

            {/* Quick Tracking Search */}
            <form
              onSubmit={handleTrack}
              className="flex flex-col sm:flex-row gap-2.5 max-w-xl bg-white/10 p-2 rounded-xl border border-white/15"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  value={trackingQuery}
                  onChange={(e) => setTrackingQuery(e.target.value)}
                  placeholder="Enter Tracking # (e.g. SHP84920144)"
                  className="w-full h-10 pl-9 pr-3 rounded-lg bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <Button type="submit" variant="accent" className="h-10 shrink-0">
                Track Parcel
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/register">
                <Button variant="accent" size="lg">
                  Create Business Account
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-transparent text-white border-white/30 hover:bg-white/10 hover:text-white"
                >
                  Explore 4 Role Dashboards
                </Button>
              </Link>
            </div>
          </div>

          {/* Interactive Instant Rate Estimator Card */}
          <div className="lg:col-span-5">
            <Card className="bg-white text-slate-900 shadow-2xl border-0 overflow-hidden">
              <div className="bg-slate-100 px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F2440]">
                  Instant B2B Rate Estimator
                </span>
                <Badge variant="orange">Live Partner Tariffs</Badge>
              </div>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={calcWeight}
                      onChange={(e) =>
                        setCalcWeight(Math.max(1, Number(e.target.value) || 1))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-600 block mb-1">
                      Service Speed
                    </label>
                    <select
                      value={calcType}
                      onChange={(e) =>
                        setCalcType(e.target.value as "STANDARD" | "EXPRESS")
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-semibold bg-white"
                    >
                      <option value="EXPRESS">Express (1-2 Days)</option>
                      <option value="STANDARD">Standard (4-5 Days)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {sampleQuotes.map((q) => (
                    <div
                      key={q.rateId}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {q.courierName}
                        </p>
                        <p className="text-xs text-slate-500">
                          SLA {q.slaScore}% • Est. {q.estimatedDays} day(s)
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-base font-bold text-[#0F2440]">
                          {formatINR(q.totalAmount)}
                        </p>
                        <p className="text-[11px] text-slate-500">incl. 18% GST</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link href="/dashboard/customer/create-shipment" className="block">
                  <Button variant="primary" className="w-full">
                    Book Shipment Now
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Verified Courier & Fleet Partners", value: "240+" },
            { label: "Pin Codes & Industrial Hubs", value: "18,500+" },
            { label: "On-Time B2B SLA Performance", value: "97.4%" },
            { label: "GST & Razorpay Automated", value: "100%" },
          ].map((m) => (
            <div key={m.label}>
              <p className="text-2xl sm:text-3xl font-bold text-[#0F2440]">
                {m.value}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Ecosystem Portals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="max-w-2xl">
          <Badge variant="navy">4 Role-Based Workspaces</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
            Purpose-built portals for every stakeholder in the supply chain
          </h2>
          <p className="text-slate-600 mt-2">
            Launch any role dashboard directly to test live bookings, rate
            comparisons, fleet bidding, and platform governance.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              role: "BUSINESS_CUSTOMER" as const,
              title: "Business Customer",
              href: "/dashboard/customer",
              icon: Building2,
              points: [
                "Compare courier rates & book",
                "Bulk Excel/CSV manifest upload",
                "Request & compare truck quotes",
                "Download GST invoices & plans",
              ],
            },
            {
              role: "COURIER_PARTNER" as const,
              title: "Courier Partner",
              href: "/dashboard/courier",
              icon: Package,
              points: [
                "Accept bookings & assign AWB",
                "Pickup & delivery milestone updates",
                "Configure zone & weight tariffs",
                "Track earnings & settlements",
              ],
            },
            {
              role: "TRANSPORTER" as const,
              title: "Transporter",
              href: "/dashboard/transporter",
              icon: Truck,
              points: [
                "Bid on open B2B truck loads",
                "Manage trucks & verified drivers",
                "Update live trip delivery status",
                "View payouts & fleet analytics",
              ],
            },
            {
              role: "SUPER_ADMIN" as const,
              title: "Super Admin",
              href: "/dashboard/admin",
              icon: BarChart3,
              points: [
                "Approve couriers & transporters",
                "Configure commission percentages",
                "Edit subscription pricing & limits",
                "Manage payments, refunds & disputes",
              ],
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.role} className="flex flex-col justify-between p-5">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#0F2440]/10 text-[#0F2440] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {card.title}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() => {
                    loginDemoRole(card.role);
                    router.push(card.href);
                  }}
                  className="mt-6 w-full h-10 rounded-lg border border-slate-300 text-sm font-semibold text-[#0F2440] hover:bg-[#0F2440] hover:text-white transition flex items-center justify-center gap-2"
                >
                  Open {card.title}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Brand Truck & Fleet Showcase */}
      <section className="bg-white border-y border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-slate-50 to-orange-50/40 p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-sm">
            <div className="space-y-3 max-w-xl">
              <Badge variant="orange">{BRAND.name} Fleet Identity</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#082447]">
                From Express Parcels to Heavy Commercial Trucks
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Headquartered in <strong>{BRAND.address}</strong>, {BRAND.name}{" "}
                powers smart courier rate comparison, bulk CSV/Excel manifests,
                and verified truck quotations across India.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/services/transport">
                  <Button variant="primary">
                    Explore 7 Truck Categories
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button variant="outline">
                    Call Desk: {BRAND.phone}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Same-Theme Navy & Cargo Orange Branded Truck Card */}
            <div className="w-full lg:w-[440px] bg-white rounded-2xl border border-slate-200 p-5 shadow-md space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <BrandLogo heightClass="h-9" />
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#082447] text-white">
                  Fleet &amp; Courier
                </span>
              </div>
              <svg
                viewBox="0 0 420 130"
                className="w-full h-28"
                aria-label="HempiCargo branded logistics truck"
              >
                {/* Speed streaks */}
                <path d="M24 38 H118 L108 46 H16 Z" fill="#F26500" />
                <path d="M40 54 H112 L104 61 H34 Z" fill="#F26500" opacity="0.85" />
                {/* Container body */}
                <rect x="115" y="20" width="195" height="72" rx="8" fill="#082447" />
                <rect x="128" y="32" width="168" height="46" rx="5" fill="#FFFFFF" />
                <text
                  x="212"
                  y="55"
                  textAnchor="middle"
                  fill="#082447"
                  fontSize="17"
                  fontWeight="800"
                  fontFamily="system-ui, sans-serif"
                >
                  Hempi<tspan fill="#F26500">Cargo</tspan>
                </text>
                <text
                  x="212"
                  y="70"
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="7.5"
                  fontWeight="700"
                  letterSpacing="1.4"
                  fontFamily="system-ui, sans-serif"
                >
                  MOVE SMART. DELIVER MORE.
                </text>
                {/* Cab */}
                <path
                  d="M314 38 H356 C366 38 374 45 378 58 L384 78 V92 H314 Z"
                  fill="#082447"
                />
                <path
                  d="M324 46 H353 C360 46 365 51 368 62 H324 Z"
                  fill="#E2E8F0"
                />
                {/* Orange bumper accent */}
                <rect x="110" y="92" width="276" height="6" rx="3" fill="#F26500" />
                {/* Wheels */}
                <circle cx="165" cy="103" r="15" fill="#082447" stroke="#FFFFFF" strokeWidth="3" />
                <circle cx="165" cy="103" r="6" fill="#F26500" />
                <circle cx="268" cy="103" r="15" fill="#082447" stroke="#FFFFFF" strokeWidth="3" />
                <circle cx="268" cy="103" r="6" fill="#F26500" />
                <circle cx="352" cy="103" r="15" fill="#082447" stroke="#FFFFFF" strokeWidth="3" />
                <circle cx="352" cy="103" r="6" fill="#F26500" />
              </svg>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="p-6 space-y-3">
              <FileSpreadsheet className="w-7 h-7 text-orange-500" />
              <h3 className="text-lg font-bold text-slate-900">
                Bulk Excel / CSV Shipments
              </h3>
              <p className="text-sm text-slate-600">
                Download our template, upload hundreds of rows, catch invalid
                pincodes or weights instantly, preview totals, and generate
                airway bills &amp; consolidated GST invoices in one click.
              </p>
            </Card>
            <Card className="p-6 space-y-3">
              <MapPin className="w-7 h-7 text-[#0F2440]" />
              <h3 className="text-lg font-bold text-slate-900">
                9-Stage Visual Tracking
              </h3>
              <p className="text-sm text-slate-600">
                Track every parcel from Booking Confirmed through Pickup, Hub
                Scan, Out for Delivery, Delivered, or Exception handling—built
                with a modular carrier webhook adapter.
              </p>
            </Card>
            <Card className="p-6 space-y-3">
              <Clock className="w-7 h-7 text-emerald-600" />
              <h3 className="text-lg font-bold text-slate-900">
                Competitive Truck Quotations
              </h3>
              <p className="text-sm text-slate-600">
                Need a Tata Ace, 14ft, 17ft, 20ft, or Container Truck? Post your
                lane once, compare transporter quotations side-by-side, and lock
                verified fleet capacity.
              </p>
            </Card>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {VEHICLE_CATEGORIES.map((v) => (
              <div
                key={v.name}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-center"
              >
                <Truck className="w-5 h-5 text-[#0F2440] mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-900">{v.name}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Up to {v.capacityKg} kg
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="navy">Monthly B2B Plans</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
            Transparent pricing that scales with your dispatch volume
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {state.subscriptionPlans.map((plan) => (
            <Card
              key={plan.id}
              className={`p-6 flex flex-col justify-between ${
                plan.highlighted
                  ? "border-2 border-orange-500 shadow-lg"
                  : "border border-slate-200"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">
                    {plan.name}
                  </h3>
                  {plan.highlighted && (
                    <Badge variant="orange">Most Popular</Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">{plan.tagline}</p>
                <p className="mt-5 text-3xl font-extrabold text-[#0F2440]">
                  {formatINR(plan.monthlyPrice)}
                  <span className="text-sm font-normal text-slate-500">
                    /month
                  </span>
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href="/pricing" className="mt-6 block">
                <Button
                  variant={plan.highlighted ? "accent" : "outline"}
                  className="w-full"
                >
                  Choose {plan.name}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
