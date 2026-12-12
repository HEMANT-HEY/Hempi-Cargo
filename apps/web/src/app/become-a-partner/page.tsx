import React from "react";
import Link from "next/link";
import { PackageCheck, Truck, CheckCircle2, ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function BecomePartnerPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <section className="bg-[#0F2440] text-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <Badge variant="orange">Partner Network</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold">
            Grow Your Courier or Fleet Business with High-Intent B2B Demand
          </h1>
          <p className="text-slate-300 max-w-2xl">
            Join HempiCargo as a verified Courier Partner or Commercial
            Transporter. Receive steady corporate dispatches and automated
            settlements.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid md:grid-cols-2 gap-8 flex-1">
        <Card className="p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0F2440]/10 text-[#0F2440] flex items-center justify-center">
              <PackageCheck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Courier Partner Program
            </h2>
            <p className="text-sm text-slate-600">
              For regional &amp; national courier companies looking for recurring
              B2B parcel volume, bulk manifests, and scheduled dock pickups.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                "Define your own weight slabs, zones & delivery pin codes",
                "Accept/reject incoming bookings & assign tracking numbers",
                "Real-time pickup & delivery status management",
                "Transparent commission deductions & settlement ledger",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/register?role=COURIER_PARTNER">
            <Button variant="primary" className="w-full" size="lg">
              Apply as Courier Partner
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </Card>

        <Card className="p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Transporter &amp; Fleet Owner
            </h2>
            <p className="text-sm text-slate-600">
              For truck owners and freight operators running Tata Ace, Pickup,
              Mini Truck, 14ft/17ft/20ft, or Container Trucks across India.
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                "Browse verified B2B load requests & submit quotations",
                "Register multiple trucks & assign verified drivers",
                "Track active trips & update delivery milestones",
                "Direct Razorpay settlements & downloadable trip reports",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/register?role=TRANSPORTER">
            <Button variant="accent" className="w-full" size="lg">
              Apply as Transporter
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </Card>
      </section>

      <PublicFooter />
    </div>
  );
}
