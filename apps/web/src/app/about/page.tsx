import React from "react";
import Link from "next/link";
import { ShieldCheck, Globe2, Layers, Award, ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <section className="bg-[#082447] text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Badge variant="orange">About HempiCargo</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold">
            Move Smart. Deliver More. — Re-engineering B2B Logistics
          </h1>
          <p className="text-slate-300 text-lg max-w-3xl">
            Headquartered in Jodhpur, Rajasthan, HempiCargo unifies courier
            networks, regional fleet transporters, and enterprise finance teams
            into one transparent marketplace.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10 flex-1">
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              icon: Globe2,
              title: "Pan-India Multi-Modal Reach",
              desc: "From 500g express air parcels to 14-ton 32ft container trucks, businesses procure courier and FTL capacity under one SLA.",
            },
            {
              icon: ShieldCheck,
              title: "KYC & Compliance Verified",
              desc: "Every courier partner and commercial fleet owner passes GST, transport permit, and insurance verification before quoting.",
            },
            {
              icon: Layers,
              title: "Modular Carrier & ERP Architecture",
              desc: "Built with clean tracking, Razorpay billing, Google Maps routing, FCM notifications, and S3 document storage abstractions.",
            },
            {
              icon: Award,
              title: "Automated GST Financial Controls",
              desc: "Every shipment, bulk manifest, and truck booking automatically generates SAC-compliant GST invoices and audit trails.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F2440]/10 text-[#0F2440] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </Card>
            );
          })}
        </div>

        <Card className="p-8 bg-[#0F2440] text-white flex flex-wrap items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold">
              Ready to streamline your B2B dispatches?
            </h3>
            <p className="text-sm text-slate-300 mt-1">
              Start on our Basic plan or book a commercial truck quotation in
              under 2 minutes.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/register">
              <Button variant="accent">
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button
                variant="outline"
                className="bg-transparent text-white border-white/30 hover:bg-white/10"
              >
                Talk to Sales
              </Button>
            </Link>
          </div>
        </Card>
      </section>

      <PublicFooter />
    </div>
  );
}
