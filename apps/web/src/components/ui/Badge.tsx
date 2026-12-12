import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "navy" | "orange" | "green" | "amber" | "red" | "slate";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  navy: "bg-[#0F2440]/10 text-[#0F2440] border-[#0F2440]/20",
  orange: "bg-orange-50 text-orange-700 border-orange-200",
  green: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  red: "bg-rose-50 text-rose-700 border-rose-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export function Badge({
  variant = "slate",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function statusBadgeVariant(status: string): BadgeVariant {
  switch (status) {
    case "DELIVERED":
    case "ACTIVE":
    case "VERIFIED":
    case "CAPTURED":
    case "ACCEPTED":
    case "RESOLVED":
    case "CONFIRMED":
      return "green";
    case "IN_TRANSIT":
    case "OUT_FOR_DELIVERY":
    case "ARRIVED_AT_HUB":
    case "PICKED_UP":
    case "IN_PROGRESS":
    case "QUOTED":
      return "navy";
    case "BOOKING_CONFIRMED":
    case "PICKUP_SCHEDULED":
    case "PENDING":
    case "PENDING_VERIFICATION":
    case "OPEN":
    case "OPEN_FOR_QUOTES":
    case "REFUND_REQUESTED":
      return "amber";
    case "DELIVERY_FAILED":
    case "RETURNED":
    case "SUSPENDED":
    case "REJECTED":
    case "CANCELLED":
    case "REFUNDED":
      return "red";
    default:
      return "slate";
  }
}
