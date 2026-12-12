import React from "react";
import Link from "next/link";
import { Phone, MapPin } from "lucide-react";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function PublicFooter() {
  return (
    <footer className="bg-[#082447] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <BrandLogo framed heightClass="h-10" />
          <p className="text-sm text-slate-300 leading-relaxed">
            <strong className="text-white">{BRAND.name}</strong> —{" "}
            <span className="text-[#F26500] font-semibold">{BRAND.tagline}</span>{" "}
            India&apos;s B2B courier &amp; freight marketplace connecting business
            shippers, courier partners, and fleet operators.
          </p>
          <div className="space-y-2 text-xs text-slate-300">
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#F26500]" />
              <span>{BRAND.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#F26500]" />
              <span>{BRAND.address}</span>
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Solutions</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/services" className="hover:text-white transition">
                All Logistics Services
              </Link>
            </li>
            <li>
              <Link href="/services/courier" className="hover:text-white transition">
                B2B Courier Aggregation
              </Link>
            </li>
            <li>
              <Link href="/services/transport" className="hover:text-white transition">
                Commercial Truck Booking
              </Link>
            </li>
            <li>
              <Link href="/track" className="hover:text-white transition">
                Real-Time Shipment Tracking
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-white transition">
                Business Subscription Plans
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Role Portals</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/dashboard/customer" className="hover:text-white transition">
                Business Customer Portal
              </Link>
            </li>
            <li>
              <Link href="/dashboard/courier" className="hover:text-white transition">
                Courier Partner Console
              </Link>
            </li>
            <li>
              <Link href="/dashboard/transporter" className="hover:text-white transition">
                Transporter &amp; Fleet Hub
              </Link>
            </li>
            <li>
              <Link href="/dashboard/admin" className="hover:text-white transition">
                Super Admin Control Center
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Company</h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/about" className="hover:text-white transition">
                About {BRAND.name}
              </Link>
            </li>
            <li>
              <Link href="/become-a-partner" className="hover:text-white transition">
                Become a Logistics Partner
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition">
                Contact Desk ({BRAND.address})
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white transition">
                Sign In
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-white transition">
                Create Business Account
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. {BRAND.tagline}
          </p>
          <p>
            {BRAND.address} • {BRAND.phone} • {BRAND.gstStatus}
          </p>
        </div>
      </div>
    </footer>
  );
}
