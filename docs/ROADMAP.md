# ShipConnect – 4-Phase Development Roadmap

## Phase 1: Foundation, UI/UX, Auth & Role-Based Dashboards
- [x] Monorepo & modular project structure (`apps/web`, `apps/api`, `packages/database`)
- [x] Complete 20-table PostgreSQL Prisma schema (`packages/database/prisma/schema.prisma`)
- [x] Premium B2B Logistics SaaS UI design system (Navy `#0F2440`, Orange `#F97316`, light grey surfaces)
- [x] Public website: Home, About Us, Services, Courier Services, Transport Services, Pricing, Become a Partner, Contact Us, Public Tracking
- [x] Auth flows: Role-based Login, Register, OTP verification step, and instant Demo Role Switcher
- [x] Interactive Customer, Courier Partner, Transporter, and Super Admin Dashboards

## Phase 2: Backend APIs, PostgreSQL Schema & Auth Integration
- [x] Prisma seed script (`packages/database/prisma/seed.ts`) & database health bridge (`apps/api/src/store/prismaBridge.ts`)
- [x] JWT authentication, `bcryptjs` password hashing, and OTP verification endpoints (`/api/v1/auth/*`)
- [x] Zod request validation, Express rate limiting, Helmet security headers, and RBAC guards (`requireRole`)
- [x] Complete REST API modules (`auth`, `shipments`, `couriers`, `transport`, `billing`, `admin`)
- [x] Frontend REST client (`apps/web/src/lib/api/client.ts`) wired to `PlatformContext`

## Phase 3: External Integrations, Bulk Processing & Billing
- [x] Razorpay order creation, HMAC SHA-256 signature verification, webhook verification & refund workflow
- [x] Automated GST (CGST/SGST) invoice generation & downloadable printable invoice/label modals
- [x] Bulk shipment validation & batch processing endpoint (`/api/v1/shipments/bulk`) + Excel/CSV UI validation
- [x] Carrier tracking webhook ingestion (`/api/v1/shipments/webhooks/carrier`) & polling adapter
- [x] Google Maps Distance Matrix adapter, FCM notification dispatcher, and AWS S3 pre-signed upload guard

## Phase 4: Testing, Security Hardening & Production Deployment
- [x] API & security integration test suite (`apps/api/tests/api.test.ts` with Vitest + Supertest)
- [x] Strict MIME & size validation on document uploads, timing-safe HMAC verification, RBAC boundary tests
- [x] Production Docker & Compose setup (`docker-compose.yml`, `apps/api/Dockerfile`, `apps/web/Dockerfile`)
- [x] Full TypeScript checks (`tsc --noEmit`) & Next.js production build verification
