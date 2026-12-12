import React from "react";
import { BRAND } from "@/config/brand";

export function BrandLogo({
  className = "",
  heightClass = "h-10",
  framed = false,
}: {
  className?: string;
  heightClass?: string;
  framed?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center ${
        framed ? "bg-white rounded-xl px-3 py-1.5 shadow-sm" : ""
      } ${className}`}
    >
      <img
        src={BRAND.logoPath}
        alt={`${BRAND.name} - ${BRAND.tagline}`}
        className={`${heightClass} w-auto object-contain select-none`}
      />
    </div>
  );
}
