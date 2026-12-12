# ShipConnect – System Architecture & Folder Structure

## 1. Platform Overview
ShipConnect is a multi-tenant B2B Courier & Logistics Marketplace connecting Business Customers, Courier Partners, Transporters, and Platform Super Admins.

## 2. Repository Layout

```text
e:\cargovex\
├── apps/
│   ├── web/                          # Next.js 14 (App Router, TypeScript, Tailwind CSS)
│   │   ├── src/
│   │   │   ├── app/                  # Public website, auth, & 4 role-based dashboards
│   │   │   │   ├── (public)/         # Home, About, Services, Pricing, Partner, Contact, Track
│   │   │   │   ├── login/            # Login + OTP verification + Demo Role Switcher
│   │   │   │   ├── register/         # Role-based registration + OTP onboarding
│   │   │   │   └── dashboard/
│   │   │   │       ├── customer/     # Overview, Create, Bulk, Shipments, Track, Rates, Transport, Invoices, Payments, Subscriptions, Support
│   │   │   │       ├── courier/      # Dashboard, Requests, Shipments, Pickups, Deliveries, Rates, Earnings, Reports, Profile
│   │   │   │       ├── transporter/  # Dashboard, Loads, Bookings, Vehicles, Drivers, Quotations, Earnings, Reports, Profile
│   │   │   │       └── admin/        # Analytics, Customers, Couriers, Transporters, Shipments, Bookings, Payments, Commissions, Subscriptions, Reports, Settings
│   │   │   ├── components/
│   │   │   │   ├── ui/               # Shadcn-inspired reusable primitives (Button, Card, Table, Modal, Badge, Tabs, Input)
│   │   │   │   ├── layout/           # PublicHeader, PublicFooter, DashboardShell, SidebarNav
│   │   │   │   ├── charts/           # Recharts analytics wrappers
│   │   │   │   └── logistics/        # TrackingTimeline, RateComparisonTable, InvoiceModal, ShippingLabelModal, RazorpayCheckoutModal
│   │   │   ├── context/              # PlatformContext (reactive store + localStorage persistence + API adapter ready)
│   │   │   ├── data/                 # Realistic B2B seed data (users, rates, shipments, vehicles, invoices, plans)
│   │   │   ├── lib/
│   │   │   │   ├── api/              # Modular service layer (shipments, rates, transport, billing, tracking adapters)
│   │   │   │   ├── integrations/     # Modular stubs for Razorpay, Google Maps, FCM, AWS S3, Carrier Tracking APIs
│   │   │   │   └── utils.ts          # Formatting, GST, volumetric weight, CSV/XLSX helpers
│   │   │   └── types/                # Strict TypeScript domain models & DTOs
│   └── api/                          # Modular Node.js + Express + TypeScript REST API scaffold (Phase 2 ready)
│       └── src/
│           ├── config/               # Env validation & integration config
│           ├── middleware/           # JWT auth, RBAC guard, rate limiter, Zod validator, secure file upload
│           ├── modules/              # Domain modules (auth, shipments, couriers, transport, billing, subscriptions, admin)
│           └── integrations/         # Razorpay, Google Maps, FCM, AWS S3 service adapters
├── packages/
│   └── database/
│       └── prisma/
│           └── schema.prisma         # Complete PostgreSQL schema (all 20 tables + enums + indexes)
└── docs/
    ├── ARCHITECTURE.md
    └── ROADMAP.md
```

## 3. Core Architectural Principles
1. **Modular Integration Layer**: Carrier tracking APIs, Razorpay checkout/webhooks, Google Maps Distance Matrix, Firebase Cloud Messaging, and AWS S3 signed URLs sit behind clean interface adapters so Milestone 1 demo flows swap seamlessly to live APIs in Phase 2/3.
2. **Role-Based Access Control (RBAC)**: Strict separation of `BUSINESS_CUSTOMER`, `COURIER_PARTNER`, `TRANSPORTER`, and `SUPER_ADMIN` across routes, sidebar navigation, and backend middleware.
3. **Financial & Audit Integrity**: Raw card data is never stored; GST (CGST/SGST/IGST) invoices, Razorpay transaction IDs, platform commissions, and settlements are modeled as immutable ledger entries.
