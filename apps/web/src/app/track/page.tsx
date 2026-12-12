"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, PackageSearch } from "lucide-react";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TrackingTimeline } from "@/components/logistics/TrackingTimeline";
import { usePlatform } from "@/context/PlatformContext";

function PublicTrackContent() {
  const searchParams = useSearchParams();
  const { state } = usePlatform();
  const initialQ = searchParams.get("q") || "SHP84920144";
  const [query, setQuery] = useState(initialQ);
  const [activeQuery, setActiveQuery] = useState(initialQ);

  const shipment = state.shipments.find(
    (s) =>
      s.trackingNumber.toLowerCase() === activeQuery.trim().toLowerCase() ||
      s.bookingReference.toLowerCase() === activeQuery.trim().toLowerCase()
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(query);
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 flex-1 w-full">
      <Card className="p-6 space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Tracking Number (e.g. SHP84920144) or Booking Ref (BK-401920)"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2440]/20"
            />
          </div>
          <Button type="submit" variant="accent" className="h-11 px-6">
            Track Shipment
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Demo tracking IDs:</span>
          {state.shipments.slice(0, 4).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setQuery(s.trackingNumber);
                setActiveQuery(s.trackingNumber);
              }}
              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 font-mono text-slate-700 transition"
            >
              {s.trackingNumber}
            </button>
          ))}
        </div>
      </Card>

      {shipment ? (
        <Card className="p-6">
          <TrackingTimeline shipment={shipment} />
        </Card>
      ) : (
        <Card className="p-12 text-center space-y-3">
          <PackageSearch className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-lg font-semibold text-slate-900">
            No shipment found for &ldquo;{activeQuery}&rdquo;
          </h3>
          <p className="text-sm text-slate-500">
            Verify the AWB / tracking number or click one of the live demo IDs
            above.
          </p>
        </Card>
      )}
    </section>
  );
}

export default function PublicTrackPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicHeader />
      <section className="bg-[#0F2440] text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <Badge variant="orange">Real-Time Tracking</Badge>
          <h1 className="text-3xl font-bold">Track Your B2B Shipment</h1>
          <p className="text-slate-300 text-sm">
            Visual 9-stage milestone tracker with modular carrier tracking API
            integration.
          </p>
        </div>
      </section>
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto p-8 text-sm text-slate-500">
            Loading tracking console...
          </div>
        }
      >
        <PublicTrackContent />
      </Suspense>
      <PublicFooter />
    </div>
  );
}
