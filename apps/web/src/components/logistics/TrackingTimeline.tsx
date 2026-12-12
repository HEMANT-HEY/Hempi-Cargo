"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  RefreshCw,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import {
  SHIPMENT_STATUS_LABELS,
  SHIPMENT_STATUS_ORDER,
  Shipment,
} from "@/types/domain";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/utils";
import { carrierTrackingAdapter } from "@/lib/integrations/adapters";

export function TrackingTimeline({ shipment }: { shipment: Shipment }) {
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const currentIdx = SHIPMENT_STATUS_ORDER.indexOf(shipment.status);
  const isException =
    shipment.status === "DELIVERY_FAILED" || shipment.status === "RETURNED";

  const handleCarrierSync = async () => {
    setSyncing(true);
    const res = await carrierTrackingAdapter.fetchLatestCheckpoint(
      shipment.trackingNumber
    );
    setSyncMessage(
      `Synced with ${carrierTrackingAdapter.driverName}: last ping at ${res.hub} (${formatDateTime(res.syncedAt)})`
    );
    setSyncing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-sm font-bold text-[#0F2440]">
              {shipment.trackingNumber}
            </span>
            <Badge variant={statusBadgeVariant(shipment.status)}>
              {SHIPMENT_STATUS_LABELS[shipment.status]}
            </Badge>
            <Badge variant="slate">{shipment.deliveryType}</Badge>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            {shipment.originCity} → {shipment.destinationCity} •{" "}
            {shipment.courierCompanyName} • {shipment.weightKg} kg (
            {shipment.packageType})
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCarrierSync}
          disabled={syncing}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "Syncing Carrier API..." : "Sync Carrier API"}
        </Button>
      </div>

      {syncMessage && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {syncMessage}
        </div>
      )}

      {isException && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {shipment.status === "DELIVERY_FAILED" ? (
            <AlertTriangle className="w-5 h-5 shrink-0" />
          ) : (
            <RotateCcw className="w-5 h-5 shrink-0" />
          )}
          <div>
            <p className="font-semibold">
              {SHIPMENT_STATUS_LABELS[shipment.status]}
            </p>
            <p className="text-xs text-rose-700 mt-0.5">
              See checkpoint history below for courier remarks and next steps.
            </p>
          </div>
        </div>
      )}

      {/* Horizontal 7-step progress rail */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[680px] grid grid-cols-7 gap-2">
          {SHIPMENT_STATUS_ORDER.map((st, idx) => {
            const reached = !isException && currentIdx >= idx;
            const isCurrent = !isException && currentIdx === idx;
            return (
              <div key={st} className="relative flex flex-col items-center text-center">
                {idx < SHIPMENT_STATUS_ORDER.length - 1 && (
                  <div
                    className={`absolute top-4 left-1/2 w-full h-0.5 ${
                      !isException && currentIdx > idx
                        ? "bg-orange-500"
                        : "bg-slate-200"
                    }`}
                  />
                )}
                <div
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                    reached
                      ? isCurrent
                        ? "bg-orange-500 border-orange-500 text-white"
                        : "bg-[#0F2440] border-[#0F2440] text-white"
                      : "bg-white border-slate-300 text-slate-400"
                  }`}
                >
                  {reached ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Circle className="w-3.5 h-3.5" />
                  )}
                </div>
                <span
                  className={`mt-2 text-[11px] font-medium leading-tight ${
                    reached ? "text-slate-900" : "text-slate-400"
                  }`}
                >
                  {SHIPMENT_STATUS_LABELS[st]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed chronological checkpoint log */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Checkpoint Audit Log ({shipment.trackingEvents.length} events)
        </h4>
        <div className="space-y-3 border-l-2 border-slate-200 ml-3 pl-5">
          {[...shipment.trackingEvents].reverse().map((evt) => (
            <div key={evt.id} className="relative">
              <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-orange-500 ring-4 ring-white" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {SHIPMENT_STATUS_LABELS[evt.status]}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                    {evt.source}
                  </span>
                </div>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(evt.timestamp)}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1">{evt.remarks}</p>
              <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-orange-500" />
                {evt.location}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
