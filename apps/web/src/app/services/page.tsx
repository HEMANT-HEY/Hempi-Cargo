import React from "react";
import Link from "next/link";
import { Package, Truck, FileSpreadsheet, MapPin, ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function ServicesPage() {
  const modules = [
    {
      icon: Package,
      title: "B2B Courier Services",
      badge: "Standard & Express",
      desc: "Compare real-time tariffs across verified national and regional courier companies, generate airway bills, and manage scheduled dock pickups.",
      href: "/services/courier",
      cta: "Explore Courier Services",
    },
    {
      icon: Truck,
      title: "Commercial Transport Vehicles",
      badge: "7 Vehicle Categories",
      desc: "Book Tata Ace, Pickup Trucks, Mini Trucks, 14ft/17ft/20ft trucks, and 32ft Container Trucks through competitive transporter bidding.",
      href: "/services/transport",
      cta: "Explore Transport Fleet",
    },
    {
      icon: FileSpreadsheet,
      title: "Bulk Shipment Automation",
      badge: "Excel & CSV",
      desc: "Upload multi-row dispatch sheets, automatically validate addresses and weights, preview errors, and generate bulk labels & GST invoices.",
      href: "/dashboard/customer/bulk-shipment",
      cta: "Try Bulk Upload",
    },
    {
      icon: MapPin,
      title: "Unified Shipment Tracking",
      badge: "9 Milestone Stages",
      desc: "Visual real-time shipment timeline with hub checkpoints, courier API sync, and exception notifications.",
      href: "/track",
      cta: "Track a Shipment",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <section className="bg-[#0F2440] text-white py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <Badge variant="orange">Platform Capabilities</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold">
            End-to-End B2B Courier &amp; Freight Services
          </h1>
          <p className="text-slate-300 max-w-2xl">
            Every logistics workflow—parcel booking, bulk uploads, commercial truck
            procurement, and GST invoicing—engineered into one SaaS platform.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid md:grid-cols-2 gap-6 flex-1">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.title} className="p-6 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-[#0F2440]/10 text-[#0F2440] flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <Badge variant="navy">{m.badge}</Badge>
                </div>
                <h2 className="text-xl font-bold text-slate-900">{m.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{m.desc}</p>
              </div>
              <Link href={m.href}>
                <Button variant="primary" className="w-full">
                  {m.cta}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </Card>
          );
        })}
      </section>

      <PublicFooter />
    </div>
  );
}
