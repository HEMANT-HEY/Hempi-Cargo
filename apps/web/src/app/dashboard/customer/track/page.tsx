"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, PackageSearch } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TrackingTimeline } from "@/components/logistics/TrackingTimeline";
import { usePlatform } from "@/context/PlatformContext";

function CustomerTrackContent() {
  const searchParams = useSearchParams();
  const { state } = usePlatform();
  const initialQ = searchParams.get("q") || state.shipments[0]?.trackingNumber || "";
  const [query, setQuery] = useState(initialQ);
  const [activeQ, setActiveQ] = useState(initialQ);

  const shipment = state.shipments.find(
    (s) =>
      s.trackingNumber.toLowerCase() === activeQ.trim().toLowerCase() ||
      s.bookingReference.toLowerCase() === activeQ.trim().toLowerCase()
  );

  return (
    <div className="space-y-6">
      <Card className="p-5 space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setActiveQ(query);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter tracking number or booking reference..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <Button type="submit" variant="accent">
            Track Shipment
          </Button>
        </form>

        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          <span>Quick select:</span>
          {state.shipments.slice(0, 5).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setQuery(s.trackingNumber);
                setActiveQ(s.trackingNumber);
              }}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 font-mono text-slate-700"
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
        <Card className="p-12 text-center space-y-2">
          <PackageSearch className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="font-semibold text-slate-900">
            No shipment found for &ldquo;{activeQ}&rdquo;
          </p>
        </Card>
      )}
    </div>
  );
}

export default function CustomerTrackPage() {
  return (
    <DashboardShell
      role="BUSINESS_CUSTOMER"
      title="Track Shipment"
      subtitle="Live 9-stage milestone tracker with modular carrier API integration"
    >
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <CustomerTrackContent />
      </Suspense>
    </DashboardShell>
  );
}
