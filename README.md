<p align="center">
  <img src="docs/assets/hempicargo-logo.png" alt="HempiCargo - Move Smart. Deliver More." width="460" />
</p>

<h1 align="center">HempiCargo — B2B Courier &amp; Logistics Marketplace</h1>

<p align="center">
  <strong>Move Smart. Deliver More.</strong><br/>
  A full-stack B2B logistics SaaS marketplace connecting Business Shippers, Courier Companies, Commercial Transporters, and Platform Super Admins.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14%20App%20Router-082447?style=for-the-badge" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-123663?style=for-the-badge" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-Express%20REST%20API-F26500?style=for-the-badge" alt="Express API" />
  <img src="https://img.shields.io/badge/PostgreSQL-Prisma%20ORM%20(20%20Tables)-082447?style=for-the-badge" alt="Prisma" />
</p>

---

## Overview

**HempiCargo** (headquartered in **Jodhpur, Rajasthan**) unifies multi-carrier B2B parcel shipping, bulk Excel/CSV manifest processing, on-demand commercial truck bidding, 9-stage shipment tracking, Razorpay checkout, and GST-ready invoicing in a single platform.

### Brand Identity & Theme
- **Brand Name:** HempiCargo
- **Tagline:** *Move Smart. Deliver More.*
- **Theme Colors:** Deep Navy (`#082447`) & Cargo Orange (`#F26500`) on clean light-grey (`#F8FAFC`) and white surfaces
- **Operations Desk:** `+91 8306844214` • Jodhpur, Rajasthan *(Email & GSTIN can be added directly from Admin Settings or `apps/web/src/config/brand.ts`)*

---

## Key Capabilities & 4 Role Portals

### 1. Public Website & Dummy Auth Screens
- **Public Pages:** Home (with Instant Rate Estimator & Branded Truck Showcase), About Us, Services, Courier Services, Transport Services (7 truck categories), Pricing, Become a Partner, Contact Us, and Public Shipment Tracking (`/track`).
- **Dummy Authentication & OTP Flow (`/login`, `/register`):**
  - Pre-configured **Dummy Auth + OTP Verification** screens ready for immediate demo testing, structured over [`apps/web/src/lib/api/client.ts`](apps/web/src/lib/api/client.ts) so live backend API authentication swaps in seamlessly.
  - **1-Click Role Demo Access** for instant switching between all 4 roles.

### 2. Business Customer Portal (`/dashboard/customer`)
- **Create Shipment:** Pickup/delivery addresses, volumetric weight (`L×W×H / 5000`), Standard vs. Express rate comparison, Razorpay checkout, airway bill label & invoice generation.
- **Bulk Shipment Upload:** Downloadable `.xlsx` template, row-by-row validation highlighting invalid rows, batch booking, bulk shipping labels & consolidated invoices.
- **9-Stage Visual Tracking:** `Booking Confirmed` → `Pickup Scheduled` → `Picked Up` → `In Transit` → `Arrived at Hub` → `Out for Delivery` → `Delivered` / `Delivery Failed` / `Returned`.
- **Transport Booking:** Post load requirements across **Tata Ace, Pickup Truck, Mini Truck, 14ft, 17ft, 20ft, and Container Truck**, compare transporter quotations, and accept the best quote.
- **Billing & Plans:** Downloadable printable GST Invoices, Razorpay payment history & refund requests, monthly subscription plans (**Basic ₹1,499**, **Professional ₹4,999**, **Enterprise ₹14,999**), saved addresses, and support tickets.

### 3. Courier Partner Portal (`/dashboard/courier`)
- Review new booking requests, accept & assign tracking numbers, or reject orders.
- Manage pickups, last-mile deliveries, and push 9-stage tracking updates.
- Publish and toggle zone/weight rate slabs, monitor net earnings after platform commission, and export performance CSVs.

### 4. Transporter & Fleet Portal (`/dashboard/transporter`)
- Browse open B2B load requests and submit quotations with assigned truck, driver, transit hours, and notes.
- Register commercial vehicles across all 7 categories and manage verified drivers.
- Update active trip delivery status and track payouts.

### 5. Super Admin Control Center (`/dashboard/admin`)
- Platform-wide GMV, commission, and shipment analytics (Recharts).
- Approve or suspend Business Customers, Courier Partners, and Transporters.
- Configure global courier & transport commission percentages, edit subscription plan pricing/limits, approve payment refunds, manage service categories, and resolve support disputes.

---

## Project Architecture

```text
e:\cargovex\
├── apps/
│   ├── web/                       # Next.js 14 (App Router), TypeScript, Tailwind CSS, Recharts, XLSX
│   │   ├── public/images/         # HempiCargo brand logo
│   │   └── src/
│   │       ├── app/               # 52 routes (Public site, Auth, 4 Role Dashboards)
│   │       ├── components/        # Reusable UI primitives, layouts, charts, Invoice/Label/Razorpay modals
│   │       ├── config/brand.ts    # Centralized HempiCargo brand details
│   │       ├── context/           # Reactive PlatformContext + localStorage + API client sync
│   │       └── lib/               # Modular API client, Razorpay/Maps/Tracking adapters, CSV/weight utils
│   └── api/                       # Node.js + Express + TypeScript REST API
│       ├── src/
│       │   ├── config/            # Environment validation
│       │   ├── middleware/        # JWT auth, bcryptjs, RBAC requireRole, Zod validation, MIME guard
│       │   ├── integrations/      # Razorpay HMAC, Google Maps, AWS S3 presigner, FCM, Carrier Webhook
│       │   └── modules/           # auth, shipments, couriers, transport, billing, admin
│       └── tests/                 # Vitest + Supertest integration & security test suite
├── packages/
│   └── database/
│       └── prisma/
│           ├── schema.prisma      # 20 relational PostgreSQL tables + enums + indexes
│           └── seed.ts            # Idempotent subscription plan seed
├── docs/
│   ├── assets/hempicargo-logo.png
│   ├── ARCHITECTURE.md
│   └── ROADMAP.md
└── docker-compose.yml             # Full-stack PostgreSQL + API + Web containers
```

---

## Quick Start (Local Development)

### 1. Environment Setup
Copy `.env.example` to `.env` (and `apps/web/.env.example` to `apps/web/.env.local`) and fill in your credentials when moving to live integrations:
- `DATABASE_URL` (PostgreSQL)
- `JWT_SECRET`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `GOOGLE_MAPS_API_KEY`
- `FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY`
- `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`

### 2. Run Locally
```powershell
# Start Backend REST API (http://localhost:4000)
npm --prefix apps/api run dev

# Start Next.js Frontend (http://localhost:3000)
npm --prefix apps/web run dev
```

### 3. Run Database Migrations & Tests
```powershell
# Validate & generate Prisma Client
npm --prefix packages/database run prisma:validate
npm --prefix packages/database run prisma:generate

# Run Backend API & Security Tests (Vitest + Supertest)
npm --prefix apps/api test

# Production Typecheck & Build
npm --prefix apps/api run build
npm --prefix apps/web run typecheck
npm --prefix apps/web run build
```

### 4. Run Full Stack with Docker
```powershell
docker compose up --build
```

---

## Dummy Login Credentials (Demo & Testing)

| Role | Email | Demo Password | Demo OTP | Portal Route |
| --- | --- | --- | --- | --- |
| **Business Customer** | `ops@apexindustrial.in` | `ShipConnect@2026` | `482910` | `/dashboard/customer` |
| **Courier Partner** | `dispatch@velocityxpress.in` | `ShipConnect@2026` | `482910` | `/dashboard/courier` |
| **Transporter** | `fleet@bharatfreight.in` | `ShipConnect@2026` | `482910` | `/dashboard/transporter` |
| **Super Admin** | `admin@hempicargo.in` | `ShipConnect@2026` | `482910` | `/dashboard/admin` |

> **Contact:** `+91 8306844214` • **Location:** Jodhpur, Rajasthan
