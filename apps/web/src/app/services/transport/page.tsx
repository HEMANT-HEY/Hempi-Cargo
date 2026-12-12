import React from "react";
import Link from "next/link";
import { Truck, ArrowRight, CheckCircle2 } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { VEHICLE_CATEGORIES } from "@/types/domain";
import { formatINR } from "@/lib/utils";

export default function TransportServicesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />

      <section className="bg-[#0F2440] text-white py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <Badge variant="orange">Commercial Fleet Marketplace</Badge>
          <h1 className="text-3xl sm:text-4xl font-bold">
            On-Demand B2B Transport Vehicles &amp; Competitive Bidding
          </h1>
          <p className="text-slate-300 max-w-2xl">
            Post your load requirements once and receive competing quotations from
            verified fleet owners across all 7 commercial vehicle categories.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10 flex-1">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {VEHICLE_CATEGORIES.map((v) => (
            <Card key={v.name} className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#0F2440]/10 text-[#0F2440] flex items-center justify-center">
                    <Truck className="w-5 h-5" />
                  </div>
                  <Badge variant="navy">Max {v.capacityKg} kg</Badge>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{v.name}</h2>
                <p className="text-xs text-slate-500 font-mono">
                  Deck: {v.dimensions}
                </p>
                <p className="text-sm text-slate-600">{v.idealFor}</p>
              </div>
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[11px] uppercase text-slate-400 font-semibold">
                    Benchmark Rate
                  </p>
                  <p className="text-base font-bold text-[#0F2440]">
                    ~{formatINR(v.baseFarePerKm)}/km
                  </p>
                </div>
                <Link href="/dashboard/customer/transport">
                  <Button variant="outline" size="sm">
                    Request Quotes
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-6 bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-slate-900">
                Own a commercial truck fleet?
              </h3>
              <p className="text-sm text-slate-600">
                Register as a HempiCargo Transporter to bid on verified B2B
                loads and manage drivers online.
              </p>
            </div>
          </div>
          <Link href="/register?role=TRANSPORTER">
            <Button variant="accent">Register as Transporter</Button>
          </Link>
        </Card>
      </section>

      <PublicFooter />
    </div>
  );
}
