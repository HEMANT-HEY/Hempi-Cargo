"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  FileSpreadsheet,
  Package,
  MapPin,
  Scale,
  Truck,
  FileText,
  CreditCard,
  Crown,
  LifeBuoy,
  Inbox,
  CheckSquare,
  Navigation,
  PackageCheck,
  IndianRupee,
  BarChart3,
  Building2,
  ClipboardList,
  Users,
  ShieldCheck,
  Settings,
  Percent,
  Menu,
  X,
  LogOut,
  RotateCcw,
  ExternalLink,
  BookUser,
} from "lucide-react";
import { usePlatform } from "@/context/PlatformContext";
import { UserRole } from "@/types/domain";
import { Badge } from "@/components/ui/Badge";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/layout/BrandLogo";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  BUSINESS_CUSTOMER: [
    { href: "/dashboard/customer", label: "Dashboard Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/create-shipment", label: "Create Shipment", icon: PlusCircle },
    { href: "/dashboard/customer/bulk-shipment", label: "Bulk Shipment", icon: FileSpreadsheet },
    { href: "/dashboard/customer/shipments", label: "All Shipments", icon: Package },
    { href: "/dashboard/customer/track", label: "Track Shipment", icon: MapPin },
    { href: "/dashboard/customer/compare-rates", label: "Compare Rates", icon: Scale },
    { href: "/dashboard/customer/transport", label: "Transport Booking", icon: Truck },
    { href: "/dashboard/customer/invoices", label: "Invoices", icon: FileText },
    { href: "/dashboard/customer/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/customer/subscriptions", label: "Subscription Plans", icon: Crown },
    { href: "/dashboard/customer/addresses", label: "Saved Addresses", icon: BookUser },
    { href: "/dashboard/customer/support", label: "Support", icon: LifeBuoy },
  ],
  COURIER_PARTNER: [
    { href: "/dashboard/courier", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/courier/requests", label: "New Requests", icon: Inbox },
    { href: "/dashboard/courier/shipments", label: "Accepted Shipments", icon: CheckSquare },
    { href: "/dashboard/courier/pickups", label: "Pickup Management", icon: Navigation },
    { href: "/dashboard/courier/deliveries", label: "Delivery Management", icon: PackageCheck },
    { href: "/dashboard/courier/rates", label: "Shipping Rates", icon: Scale },
    { href: "/dashboard/courier/earnings", label: "Earnings", icon: IndianRupee },
    { href: "/dashboard/courier/reports", label: "Reports", icon: BarChart3 },
    { href: "/dashboard/courier/profile", label: "Company Profile", icon: Building2 },
  ],
  TRANSPORTER: [
    { href: "/dashboard/transporter", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/transporter/loads", label: "Available Loads", icon: ClipboardList },
    { href: "/dashboard/transporter/bookings", label: "My Bookings", icon: CheckSquare },
    { href: "/dashboard/transporter/vehicles", label: "Vehicle Management", icon: Truck },
    { href: "/dashboard/transporter/drivers", label: "Driver Management", icon: Users },
    { href: "/dashboard/transporter/quotations", label: "Quotations", icon: FileText },
    { href: "/dashboard/transporter/earnings", label: "Earnings", icon: IndianRupee },
    { href: "/dashboard/transporter/reports", label: "Reports", icon: BarChart3 },
    { href: "/dashboard/transporter/profile", label: "Profile", icon: Building2 },
  ],
  SUPER_ADMIN: [
    { href: "/dashboard/admin", label: "Dashboard Analytics", icon: LayoutDashboard },
    { href: "/dashboard/admin/customers", label: "Customer Management", icon: Users },
    { href: "/dashboard/admin/couriers", label: "Courier Management", icon: PackageCheck },
    { href: "/dashboard/admin/transporters", label: "Transporter Management", icon: Truck },
    { href: "/dashboard/admin/shipments", label: "Shipment Management", icon: Package },
    { href: "/dashboard/admin/bookings", label: "Booking Management", icon: ClipboardList },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/admin/commissions", label: "Commission Management", icon: Percent },
    { href: "/dashboard/admin/subscriptions", label: "Subscription Management", icon: Crown },
    { href: "/dashboard/admin/reports", label: "Reports", icon: BarChart3 },
    { href: "/dashboard/admin/settings", label: "Settings", icon: Settings },
  ],
};

const ROLE_LABELS: Record<UserRole, string> = {
  BUSINESS_CUSTOMER: "Business Customer",
  COURIER_PARTNER: "Courier Partner",
  TRANSPORTER: "Transporter",
  SUPER_ADMIN: "Super Admin",
};

const ROLE_HOME: Record<UserRole, string> = {
  BUSINESS_CUSTOMER: "/dashboard/customer",
  COURIER_PARTNER: "/dashboard/courier",
  TRANSPORTER: "/dashboard/transporter",
  SUPER_ADMIN: "/dashboard/admin",
};

export function DashboardShell({
  role,
  title,
  subtitle,
  actions,
  children,
}: {
  role: UserRole;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, loginDemoRole, logout, resetDemoData, hydrated } =
    usePlatform();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync active demo user if navigating directly to a role workspace
  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser || currentUser.role !== role) {
      loginDemoRole(role);
    }
  }, [hydrated, currentUser, role, loginDemoRole]);

  const navItems = ROLE_NAV[role];

  const handleSwitchRole = (newRole: UserRole) => {
    loginDemoRole(newRole);
    router.push(ROLE_HOME[newRole]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#082447] text-slate-200 border-r border-slate-800 no-print">
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <Link href="/" className="flex items-center">
            <BrandLogo framed heightClass="h-8" />
          </Link>
        </div>

        <div className="px-4 py-3 border-b border-white/10">
          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
            Workspace Role
          </p>
          <p className="text-sm font-semibold text-white mt-0.5 truncate">
            {ROLE_LABELS[role]}
          </p>
          <p className="text-xs text-slate-400 truncate">
            {currentUser?.companyName || "Demo Workspace"}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-orange-500 text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Public Website
          </Link>
          <button
            onClick={() => {
              resetDemoData();
              router.push("/dashboard/customer");
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo State
          </button>
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#082447] text-slate-200 flex flex-col h-full z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <BrandLogo framed heightClass="h-7" />
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? "bg-orange-500 text-white"
                        : "text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500 truncate hidden sm:block">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0F2440]" />
              <label htmlFor="role-switcher" className="text-xs text-slate-500">
                Portal:
              </label>
              <select
                id="role-switcher"
                value={role}
                onChange={(e) => handleSwitchRole(e.target.value as UserRole)}
                className="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-[#0F2440] focus:outline-none focus:ring-2 focus:ring-[#0F2440]/20"
              >
                <option value="BUSINESS_CUSTOMER">Business Customer</option>
                <option value="COURIER_PARTNER">Courier Partner</option>
                <option value="TRANSPORTER">Transporter</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </select>
            </div>
            <Badge variant="navy" className="hidden sm:inline-flex">
              {currentUser?.fullName || ROLE_LABELS[role]}
            </Badge>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
          {actions && (
            <div className="flex flex-wrap items-center justify-end gap-3 no-print">
              {actions}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
