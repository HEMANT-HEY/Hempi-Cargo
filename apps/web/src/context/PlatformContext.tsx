"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { INITIAL_PLATFORM_STATE, PlatformSeedState } from "@/data/seed";
import {
  Address,
  ContactInquiry,
  CourierPartner,
  CourierRate,
  CustomerSubscription,
  DeliveryType,
  Driver,
  InvoiceRecord,
  PaymentRecord,
  PlatformSettings,
  PlatformUser,
  Shipment,
  ShipmentStatus,
  SubscriptionPlan,
  SubscriptionPlanCode,
  SupportTicket,
  TransportBooking,
  TransportBookingStatus,
  TransportQuotation,
  Transporter,
  UserRole,
  VEHICLE_CATEGORIES,
  Vehicle,
  VehicleCategory,
  VerificationStatus,
} from "@/types/domain";
import {
  calculateChargeableWeight,
  generateReference,
  generateTrackingNumber,
} from "@/lib/utils";
import { RazorpayOrderResult } from "@/lib/integrations/adapters";
import { setStoredToken, shipConnectApi } from "@/lib/api/client";

const STORAGE_KEY = "shipconnect_platform_v1";

export interface RateQuoteOption {
  rateId: string;
  courierPartnerId: string;
  courierName: string;
  rating: number;
  slaScore: number;
  deliveryType: DeliveryType;
  estimatedDays: number;
  zoneName: string;
  chargeableWeightKg: number;
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
}

export interface CreateShipmentInput {
  pickupAddress: string;
  deliveryAddress: string;
  originCity: string;
  destinationCity: string;
  senderName: string;
  senderMobile: string;
  receiverName: string;
  receiverMobile: string;
  packageType: string;
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  deliveryType: DeliveryType;
  pickupDate: string;
  courierPartnerId: string;
  estimatedCost: number;
  paymentResult: RazorpayOrderResult;
  bulkBatchId?: string;
}

interface PlatformContextValue {
  state: PlatformSeedState;
  currentUser: PlatformUser | null;
  inquiries: ContactInquiry[];
  hydrated: boolean;

  // Auth & Role Switching
  loginDemoRole: (role: UserRole) => PlatformUser | null;
  loginWithEmail: (email: string) => PlatformUser | null;
  registerUser: (input: {
    fullName: string;
    companyName: string;
    email: string;
    phone: string;
    role: UserRole;
    gstNumber?: string;
    city: string;
    state: string;
    serviceAreas?: string[];
  }) => PlatformUser;
  logout: () => void;

  // Customer Actions
  calculateQuotes: (params: {
    weightKg: number;
    lengthCm: number;
    widthCm: number;
    heightCm: number;
    deliveryType: DeliveryType;
  }) => RateQuoteOption[];
  createShipmentBooking: (input: CreateShipmentInput) => Shipment;
  createBulkShipments: (
    items: Omit<CreateShipmentInput, "paymentResult" | "courierPartnerId" | "estimatedCost">[],
    courierPartnerId: string,
    paymentResult: RazorpayOrderResult
  ) => Shipment[];
  addAddress: (addr: Omit<Address, "id" | "userId">) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  createTransportRequest: (input: {
    vehicleCategory: VehicleCategory;
    originCity: string;
    destinationCity: string;
    pickupAddress: string;
    deliveryAddress: string;
    loadDescription: string;
    loadWeightKg: number;
    scheduledDate: string;
    budgetHint: number;
  }) => TransportBooking;
  acceptTransportQuotation: (
    quotationId: string,
    paymentResult: RazorpayOrderResult
  ) => void;
  upgradeSubscription: (
    planCode: SubscriptionPlanCode,
    paymentResult: RazorpayOrderResult
  ) => void;
  requestRefund: (paymentId: string) => void;
  createSupportTicket: (input: {
    subject: string;
    category: SupportTicket["category"];
    priority: SupportTicket["priority"];
    description: string;
  }) => SupportTicket;
  updateCurrentUserProfile: (updates: Partial<PlatformUser>) => void;

  // Courier Actions
  acceptCourierRequest: (shipmentId: string, trackingNumber?: string) => void;
  rejectCourierRequest: (shipmentId: string, reason: string) => void;
  updateShipmentStatus: (
    shipmentId: string,
    status: ShipmentStatus,
    location: string,
    remarks: string
  ) => void;
  addCourierRate: (rate: Omit<CourierRate, "id">) => void;
  toggleCourierRate: (rateId: string) => void;
  updateCourierPartnerProfile: (partnerId: string, updates: Partial<CourierPartner>) => void;

  // Transporter Actions
  submitTransportQuotation: (input: {
    transportBookingId: string;
    transporterId: string;
    vehicleId: string;
    driverId: string;
    quotedAmount: number;
    estimatedHours: number;
    notes: string;
  }) => void;
  updateTransportBookingStatus: (bookingId: string, status: TransportBookingStatus) => void;
  addVehicle: (vehicle: Omit<Vehicle, "id">) => void;
  toggleVehicleAvailability: (vehicleId: string) => void;
  addDriver: (driver: Omit<Driver, "id">) => void;
  toggleDriverAvailability: (driverId: string) => void;
  updateTransporterProfile: (transporterId: string, updates: Partial<Transporter>) => void;

  // Admin Actions
  updateUserStatus: (userId: string, status: PlatformUser["status"]) => void;
  updateCourierVerification: (partnerId: string, status: VerificationStatus) => void;
  updateTransporterVerification: (transporterId: string, status: VerificationStatus) => void;
  approveRefund: (paymentId: string) => void;
  updateSubscriptionPlan: (planId: string, updates: Partial<SubscriptionPlan>) => void;
  updatePlatformSettings: (updates: Partial<PlatformSettings>) => void;
  resolveSupportTicket: (
    ticketId: string,
    status: SupportTicket["status"],
    resolution?: string
  ) => void;

  // Public Contact
  submitContactInquiry: (
    inquiry: Omit<ContactInquiry, "id" | "createdAt">
  ) => ContactInquiry;
  resetDemoData: () => void;
}

const PlatformContext = createContext<PlatformContextValue | undefined>(undefined);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlatformSeedState>(INITIAL_PLATFORM_STATE);
  const [currentUserId, setCurrentUserId] = useState<string | null>("usr-cust-1");
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.state) setState(parsed.state);
        if (parsed.currentUserId !== undefined) setCurrentUserId(parsed.currentUserId);
        if (parsed.inquiries) setInquiries(parsed.inquiries);
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ state, currentUserId, inquiries })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [state, currentUserId, inquiries, hydrated]);

  const currentUser =
    state.users.find((u) => u.id === currentUserId) ?? null;

  const loginDemoRole = (role: UserRole) => {
    const found =
      state.users.find((u) => u.role === role && u.status === "ACTIVE") ??
      state.users.find((u) => u.role === role) ??
      null;
    if (found) setCurrentUserId(found.id);
    return found;
  };

  const loginWithEmail = (email: string) => {
    const found =
      state.users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      ) ?? null;
    if (found) {
      setCurrentUserId(found.id);
      void shipConnectApi.login(found.email, "ShipConnect@2026").then((res) => {
        if (res.ok && res.data?.token) {
          setStoredToken(res.data.token);
        }
      });
    }
    return found;
  };

  const registerUser: PlatformContextValue["registerUser"] = (input) => {
    const newId = `usr-${Date.now()}`;
    const newUser: PlatformUser = {
      id: newId,
      email: input.email,
      phone: input.phone,
      fullName: input.fullName,
      companyName: input.companyName,
      role: input.role,
      status: input.role === "BUSINESS_CUSTOMER" ? "ACTIVE" : "PENDING_VERIFICATION",
      gstNumber: input.gstNumber,
      city: input.city,
      state: input.state,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      const next = { ...prev, users: [newUser, ...prev.users] };

      if (input.role === "BUSINESS_CUSTOMER") {
        next.customerSubscriptions = [
          {
            id: `sub-${Date.now()}`,
            userId: newId,
            planCode: "BASIC",
            planName: "Basic",
            monthlyPrice: 1499,
            shipmentLimit: 10,
            shipmentsUsed: 0,
            status: "ACTIVE",
            renewalDate: "2027-01-12",
          },
          ...prev.customerSubscriptions,
        ];
      } else if (input.role === "COURIER_PARTNER") {
        next.courierPartners = [
          {
            id: `cour-${Date.now()}`,
            userId: newId,
            companyName: input.companyName,
            contactName: input.fullName,
            email: input.email,
            phone: input.phone,
            gstNumber: input.gstNumber || "PENDING-GST",
            licenseNumber: `LOG-${Math.floor(10000 + Math.random() * 89999)}`,
            serviceLocations: input.serviceAreas?.length
              ? input.serviceAreas
              : [input.city, "Mumbai", "Delhi"],
            verificationStatus: "PENDING",
            rating: 4.5,
            slaScore: 95.0,
            trackingApiDriver: "shipconnect-standard-v1",
            totalDelivered: 0,
            joinedAt: new Date().toISOString().slice(0, 10),
          },
          ...prev.courierPartners,
        ];
      } else if (input.role === "TRANSPORTER") {
        next.transporters = [
          {
            id: `trans-${Date.now()}`,
            userId: newId,
            companyName: input.companyName,
            contactName: input.fullName,
            email: input.email,
            phone: input.phone,
            gstNumber: input.gstNumber || "PENDING-GST",
            permitNumber: `NP-${Math.floor(10000 + Math.random() * 89999)}`,
            operatingRegions: input.serviceAreas?.length
              ? input.serviceAreas
              : [input.state, "All India"],
            verificationStatus: "PENDING",
            rating: 4.5,
            completedTrips: 0,
            joinedAt: new Date().toISOString().slice(0, 10),
          },
          ...prev.transporters,
        ];
      }

      return next;
    });

    setCurrentUserId(newId);
    return newUser;
  };

  const logout = () => {
    setCurrentUserId(null);
    setStoredToken(null);
  };

  const calculateQuotes: PlatformContextValue["calculateQuotes"] = ({
    weightKg,
    lengthCm,
    widthCm,
    heightCm,
    deliveryType,
  }) => {
    const chargeableWeightKg = calculateChargeableWeight(
      weightKg,
      lengthCm,
      widthCm,
      heightCm
    );
    const gstRate = state.settings.gstRatePct / 100;

    return state.courierRates
      .filter((r) => r.isActive && r.deliveryType === deliveryType)
      .filter(
        (r) =>
          chargeableWeightKg >= r.minWeightKg &&
          chargeableWeightKg <= r.maxWeightKg
      )
      .map((r) => {
        const partner = state.courierPartners.find(
          (p) => p.id === r.courierPartnerId && p.verificationStatus === "VERIFIED"
        );
        if (!partner) return null;
        const baseAmount = Math.round(r.baseRate + chargeableWeightKg * r.perKgRate);
        const gstAmount = Math.round(baseAmount * gstRate);
        return {
          rateId: r.id,
          courierPartnerId: partner.id,
          courierName: partner.companyName,
          rating: partner.rating,
          slaScore: partner.slaScore,
          deliveryType: r.deliveryType,
          estimatedDays: r.estimatedDays,
          zoneName: r.zoneName,
          chargeableWeightKg,
          baseAmount,
          gstAmount,
          totalAmount: baseAmount + gstAmount,
        };
      })
      .filter((x): x is RateQuoteOption => x !== null)
      .sort((a, b) => a.totalAmount - b.totalAmount);
  };

  const createShipmentBooking: PlatformContextValue["createShipmentBooking"] = (
    input
  ) => {
    const customer = currentUser ?? state.users[0];
    const partner = state.courierPartners.find(
      (p) => p.id === input.courierPartnerId
    );
    const trackingNumber = generateTrackingNumber("SHP");
    const bookingReference = generateReference("BK");
    const gstAmount = Math.round(
      input.estimatedCost * (state.settings.gstRatePct / 100)
    );
    const totalAmount = input.estimatedCost + gstAmount;
    const commissionAmount = Math.round(
      input.estimatedCost * (state.settings.courierCommissionPct / 100)
    );
    const now = new Date().toISOString();

    const newShipment: Shipment = {
      id: `shp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      trackingNumber,
      bookingReference,
      customerId: customer.id,
      customerCompany: customer.companyName,
      courierPartnerId: input.courierPartnerId,
      courierCompanyName: partner?.companyName ?? "Assigned Courier",
      pickupAddress: input.pickupAddress,
      deliveryAddress: input.deliveryAddress,
      originCity: input.originCity,
      destinationCity: input.destinationCity,
      senderName: input.senderName,
      senderMobile: input.senderMobile,
      receiverName: input.receiverName,
      receiverMobile: input.receiverMobile,
      packageType: input.packageType,
      weightKg: input.weightKg,
      lengthCm: input.lengthCm,
      widthCm: input.widthCm,
      heightCm: input.heightCm,
      deliveryType: input.deliveryType,
      pickupDate: input.pickupDate,
      estimatedCost: input.estimatedCost,
      gstAmount,
      totalAmount,
      commissionAmount,
      status: "BOOKING_CONFIRMED",
      bulkBatchId: input.bulkBatchId,
      createdAt: now,
      trackingEvents: [
        {
          id: `evt-${Date.now()}`,
          status: "BOOKING_CONFIRMED",
          location: `${input.originCity || "Origin Hub"}`,
          remarks: `Booked with ${partner?.companyName ?? "Courier"} via HempiCargo`,
          source: "SYSTEM",
          timestamp: now,
        },
      ],
    };

    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      bookingReference,
      razorpayOrderId: input.paymentResult.orderId,
      razorpayPaymentId: input.paymentResult.paymentId,
      amount: totalAmount,
      currency: "INR",
      method: input.paymentResult.method,
      status: "CAPTURED",
      createdAt: now,
    };

    const newInvoice: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-SC-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      customerGstin: customer.gstNumber || "27AABCA9021K1Z5",
      bookingReference,
      description: `${input.deliveryType} Courier ${input.originCity} → ${input.destinationCity} (${input.weightKg} kg)`,
      subtotal: input.estimatedCost,
      gstRate: state.settings.gstRatePct,
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      totalAmount,
      issuedAt: now,
    };

    setState((prev) => ({
      ...prev,
      shipments: [newShipment, ...prev.shipments],
      payments: [newPayment, ...prev.payments],
      invoices: [newInvoice, ...prev.invoices],
      customerSubscriptions: prev.customerSubscriptions.map((sub) =>
        sub.userId === customer.id
          ? { ...sub, shipmentsUsed: sub.shipmentsUsed + 1 }
          : sub
      ),
    }));

    return newShipment;
  };

  const createBulkShipments: PlatformContextValue["createBulkShipments"] = (
    items,
    courierPartnerId,
    paymentResult
  ) => {
    const customer = currentUser ?? state.users[0];
    const partner = state.courierPartners.find((p) => p.id === courierPartnerId);
    const batchId = generateReference("BULK");
    const now = new Date().toISOString();

    let totalSubtotal = 0;
    const createdShipments: Shipment[] = items.map((item, idx) => {
      const rate =
        state.courierRates.find(
          (r) =>
            r.courierPartnerId === courierPartnerId &&
            r.deliveryType === item.deliveryType
        ) ?? state.courierRates[0];
      const cw = calculateChargeableWeight(
        item.weightKg,
        item.lengthCm,
        item.widthCm,
        item.heightCm
      );
      const estimatedCost = Math.round(rate.baseRate + cw * rate.perKgRate);
      const gstAmount = Math.round(
        estimatedCost * (state.settings.gstRatePct / 100)
      );
      totalSubtotal += estimatedCost;

      return {
        id: `shp-${Date.now()}-${idx}`,
        trackingNumber: generateTrackingNumber("SHP"),
        bookingReference: generateReference("BK"),
        customerId: customer.id,
        customerCompany: customer.companyName,
        courierPartnerId,
        courierCompanyName: partner?.companyName ?? "Assigned Courier",
        pickupAddress: item.pickupAddress,
        deliveryAddress: item.deliveryAddress,
        originCity: item.originCity,
        destinationCity: item.destinationCity,
        senderName: item.senderName,
        senderMobile: item.senderMobile,
        receiverName: item.receiverName,
        receiverMobile: item.receiverMobile,
        packageType: item.packageType,
        weightKg: item.weightKg,
        lengthCm: item.lengthCm,
        widthCm: item.widthCm,
        heightCm: item.heightCm,
        deliveryType: item.deliveryType,
        pickupDate: item.pickupDate,
        estimatedCost,
        gstAmount,
        totalAmount: estimatedCost + gstAmount,
        commissionAmount: Math.round(
          estimatedCost * (state.settings.courierCommissionPct / 100)
        ),
        status: "BOOKING_CONFIRMED",
        bulkBatchId: batchId,
        createdAt: now,
        trackingEvents: [
          {
            id: `evt-${Date.now()}-${idx}`,
            status: "BOOKING_CONFIRMED",
            location: item.originCity || "Origin",
            remarks: `Bulk manifest ${batchId} confirmed`,
            source: "SYSTEM",
            timestamp: now,
          },
        ],
      };
    });

    const totalGst = Math.round(
      totalSubtotal * (state.settings.gstRatePct / 100)
    );
    const totalAmount = totalSubtotal + totalGst;

    const batchPayment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      bookingReference: batchId,
      razorpayOrderId: paymentResult.orderId,
      razorpayPaymentId: paymentResult.paymentId,
      amount: totalAmount,
      currency: "INR",
      method: paymentResult.method,
      status: "CAPTURED",
      createdAt: now,
    };

    const batchInvoice: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-SC-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      customerGstin: customer.gstNumber || "27AABCA9021K1Z5",
      bookingReference: batchId,
      description: `Bulk Shipment Manifest (${createdShipments.length} parcels) via ${partner?.companyName}`,
      subtotal: totalSubtotal,
      gstRate: state.settings.gstRatePct,
      cgst: Number((totalGst / 2).toFixed(2)),
      sgst: Number((totalGst / 2).toFixed(2)),
      totalAmount,
      issuedAt: now,
    };

    setState((prev) => ({
      ...prev,
      shipments: [...createdShipments, ...prev.shipments],
      payments: [batchPayment, ...prev.payments],
      invoices: [batchInvoice, ...prev.invoices],
      customerSubscriptions: prev.customerSubscriptions.map((sub) =>
        sub.userId === customer.id
          ? { ...sub, shipmentsUsed: sub.shipmentsUsed + createdShipments.length }
          : sub
      ),
    }));

    return createdShipments;
  };

  const addAddress: PlatformContextValue["addAddress"] = (addr) => {
    const uid = currentUser?.id ?? "usr-cust-1";
    const newAddr: Address = { ...addr, id: `addr-${Date.now()}`, userId: uid };
    setState((prev) => ({
      ...prev,
      addresses: [
        newAddr,
        ...prev.addresses.map((a) =>
          addr.isDefault && a.userId === uid ? { ...a, isDefault: false } : a
        ),
      ],
    }));
  };

  const deleteAddress = (id: string) => {
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((a) => a.id !== id),
    }));
  };

  const setDefaultAddress = (id: string) => {
    const uid = currentUser?.id ?? "usr-cust-1";
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) =>
        a.userId === uid ? { ...a, isDefault: a.id === id } : a
      ),
    }));
  };

  const createTransportRequest: PlatformContextValue["createTransportRequest"] = (
    input
  ) => {
    const customer = currentUser ?? state.users[0];
    const newBooking: TransportBooking = {
      id: `tb-${Date.now()}`,
      bookingReference: generateReference("TR"),
      customerId: customer.id,
      customerCompany: customer.companyName,
      vehicleCategory: input.vehicleCategory,
      originCity: input.originCity,
      destinationCity: input.destinationCity,
      pickupAddress: input.pickupAddress,
      deliveryAddress: input.deliveryAddress,
      loadDescription: input.loadDescription,
      loadWeightKg: input.loadWeightKg,
      scheduledDate: input.scheduledDate,
      budgetHint: input.budgetHint,
      status: "OPEN_FOR_QUOTES",
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      transportBookings: [newBooking, ...prev.transportBookings],
    }));
    return newBooking;
  };

  const acceptTransportQuotation: PlatformContextValue["acceptTransportQuotation"] = (
    quotationId,
    paymentResult
  ) => {
    const quote = state.transportQuotations.find((q) => q.id === quotationId);
    if (!quote) return;
    const booking = state.transportBookings.find(
      (b) => b.id === quote.transportBookingId
    );
    if (!booking) return;
    const now = new Date().toISOString();
    const gstAmount = Math.round(
      quote.quotedAmount * (state.settings.gstRatePct / 100)
    );
    const totalAmount = quote.quotedAmount + gstAmount;

    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      userId: booking.customerId,
      customerCompany: booking.customerCompany,
      bookingReference: booking.bookingReference,
      razorpayOrderId: paymentResult.orderId,
      razorpayPaymentId: paymentResult.paymentId,
      amount: totalAmount,
      currency: "INR",
      method: paymentResult.method,
      status: "CAPTURED",
      createdAt: now,
    };

    const invoice: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-SC-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: booking.customerId,
      customerCompany: booking.customerCompany,
      customerGstin: currentUser?.gstNumber || "27AABCA9021K1Z5",
      bookingReference: booking.bookingReference,
      description: `${booking.vehicleCategory} Transport ${booking.originCity} → ${booking.destinationCity} (${quote.transporterName})`,
      subtotal: quote.quotedAmount,
      gstRate: state.settings.gstRatePct,
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      totalAmount,
      issuedAt: now,
    };

    setState((prev) => ({
      ...prev,
      transportQuotations: prev.transportQuotations.map((q) =>
        q.transportBookingId === quote.transportBookingId
          ? { ...q, status: q.id === quotationId ? "ACCEPTED" : "REJECTED" }
          : q
      ),
      transportBookings: prev.transportBookings.map((b) =>
        b.id === quote.transportBookingId
          ? {
              ...b,
              status: "CONFIRMED",
              selectedTransporterId: quote.transporterId,
              selectedTransporterName: quote.transporterName,
              acceptedAmount: quote.quotedAmount,
            }
          : b
      ),
      payments: [payment, ...prev.payments],
      invoices: [invoice, ...prev.invoices],
    }));
  };

  const upgradeSubscription: PlatformContextValue["upgradeSubscription"] = (
    planCode,
    paymentResult
  ) => {
    const customer = currentUser ?? state.users[0];
    const plan = state.subscriptionPlans.find((p) => p.code === planCode);
    if (!plan) return;
    const now = new Date().toISOString();
    const gstAmount = Math.round(
      plan.monthlyPrice * (state.settings.gstRatePct / 100)
    );
    const totalAmount = plan.monthlyPrice + gstAmount;

    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      subscriptionName: `${plan.name} Plan (Monthly)`,
      razorpayOrderId: paymentResult.orderId,
      razorpayPaymentId: paymentResult.paymentId,
      amount: totalAmount,
      currency: "INR",
      method: paymentResult.method,
      status: "CAPTURED",
      createdAt: now,
    };

    const invoice: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-SC-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: customer.id,
      customerCompany: customer.companyName,
      customerGstin: customer.gstNumber || "27AABCA9021K1Z5",
      bookingReference: `SUB-${plan.code}`,
      description: `HempiCargo ${plan.name} Monthly Subscription`,
      subtotal: plan.monthlyPrice,
      gstRate: state.settings.gstRatePct,
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      totalAmount,
      issuedAt: now,
    };

    setState((prev) => {
      const existing = prev.customerSubscriptions.find(
        (s) => s.userId === customer.id
      );
      const updatedSubs = existing
        ? prev.customerSubscriptions.map((s) =>
            s.userId === customer.id
              ? {
                  ...s,
                  planCode: plan.code,
                  planName: plan.name,
                  monthlyPrice: plan.monthlyPrice,
                  shipmentLimit: plan.shipmentLimit,
                  status: "ACTIVE" as const,
                }
              : s
          )
        : [
            {
              id: `sub-${Date.now()}`,
              userId: customer.id,
              planCode: plan.code,
              planName: plan.name,
              monthlyPrice: plan.monthlyPrice,
              shipmentLimit: plan.shipmentLimit,
              shipmentsUsed: 0,
              status: "ACTIVE" as const,
              renewalDate: "2027-01-12",
            },
            ...prev.customerSubscriptions,
          ];

      return {
        ...prev,
        customerSubscriptions: updatedSubs,
        payments: [payment, ...prev.payments],
        invoices: [invoice, ...prev.invoices],
      };
    });
  };

  const requestRefund = (paymentId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId ? { ...p, status: "REFUND_REQUESTED" } : p
      ),
    }));
  };

  const createSupportTicket: PlatformContextValue["createSupportTicket"] = (
    input
  ) => {
    const user = currentUser ?? state.users[0];
    const ticket: SupportTicket = {
      id: `tkt-${Date.now()}`,
      ticketCode: `SUP-${Math.floor(4000 + Math.random() * 5999)}`,
      userId: user.id,
      userName: user.fullName,
      companyName: user.companyName,
      subject: input.subject,
      category: input.category,
      priority: input.priority,
      status: "OPEN",
      description: input.description,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      supportTickets: [ticket, ...prev.supportTickets],
    }));
    return ticket;
  };

  const updateCurrentUserProfile = (updates: Partial<PlatformUser>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, ...updates } : u
      ),
    }));
  };

  // Courier actions
  const acceptCourierRequest = (shipmentId: string, trackingNumber?: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) => {
        if (s.id !== shipmentId) return s;
        const assignedTracking =
          trackingNumber?.trim() ||
          (s.trackingNumber === "PENDING-ASSIGN"
            ? generateTrackingNumber("SHP")
            : s.trackingNumber);
        return {
          ...s,
          trackingNumber: assignedTracking,
          status: "PICKUP_SCHEDULED",
          trackingEvents: [
            ...s.trackingEvents,
            {
              id: `evt-${Date.now()}`,
              status: "PICKUP_SCHEDULED",
              location: `${s.originCity} Dispatch Hub`,
              remarks: `Accepted by ${s.courierCompanyName}. Tracking ${assignedTracking} assigned.`,
              source: "COURIER_PARTNER",
              timestamp: now,
            },
          ],
        };
      }),
    }));
  };

  const rejectCourierRequest = (shipmentId: string, reason: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) =>
        s.id === shipmentId
          ? {
              ...s,
              status: "RETURNED",
              trackingEvents: [
                ...s.trackingEvents,
                {
                  id: `evt-${Date.now()}`,
                  status: "RETURNED",
                  location: s.originCity,
                  remarks: `Rejected by courier partner: ${reason}`,
                  source: "COURIER_PARTNER",
                  timestamp: now,
                },
              ],
            }
          : s
      ),
    }));
  };

  const updateShipmentStatus = (
    shipmentId: string,
    status: ShipmentStatus,
    location: string,
    remarks: string
  ) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) =>
        s.id === shipmentId
          ? {
              ...s,
              status,
              trackingEvents: [
                ...s.trackingEvents,
                {
                  id: `evt-${Date.now()}`,
                  status,
                  location,
                  remarks,
                  source: "COURIER_PARTNER",
                  timestamp: now,
                },
              ],
            }
          : s
      ),
    }));
  };

  const addCourierRate = (rate: Omit<CourierRate, "id">) => {
    setState((prev) => ({
      ...prev,
      courierRates: [{ ...rate, id: `rate-${Date.now()}` }, ...prev.courierRates],
    }));
  };

  const toggleCourierRate = (rateId: string) => {
    setState((prev) => ({
      ...prev,
      courierRates: prev.courierRates.map((r) =>
        r.id === rateId ? { ...r, isActive: !r.isActive } : r
      ),
    }));
  };

  const updateCourierPartnerProfile = (
    partnerId: string,
    updates: Partial<CourierPartner>
  ) => {
    setState((prev) => ({
      ...prev,
      courierPartners: prev.courierPartners.map((p) =>
        p.id === partnerId ? { ...p, ...updates } : p
      ),
    }));
  };

  // Transporter actions
  const submitTransportQuotation: PlatformContextValue["submitTransportQuotation"] =
    (input) => {
      const transporter = state.transporters.find(
        (t) => t.id === input.transporterId
      );
      const vehicle = state.vehicles.find((v) => v.id === input.vehicleId);
      const driver = state.drivers.find((d) => d.id === input.driverId);

      const newQuote: TransportQuotation = {
        id: `tq-${Date.now()}`,
        transportBookingId: input.transportBookingId,
        transporterId: input.transporterId,
        transporterName: transporter?.companyName ?? "Transporter",
        transporterRating: transporter?.rating ?? 4.6,
        vehicleId: input.vehicleId,
        vehicleReg: vehicle?.registrationNumber ?? "N/A",
        driverId: input.driverId,
        driverName: driver?.fullName ?? "Assigned Driver",
        quotedAmount: input.quotedAmount,
        estimatedHours: input.estimatedHours,
        notes: input.notes,
        status: "PENDING",
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        transportQuotations: [newQuote, ...prev.transportQuotations],
        transportBookings: prev.transportBookings.map((b) =>
          b.id === input.transportBookingId && b.status === "OPEN_FOR_QUOTES"
            ? { ...b, status: "QUOTED" }
            : b
        ),
      }));
    };

  const updateTransportBookingStatus = (
    bookingId: string,
    status: TransportBookingStatus
  ) => {
    setState((prev) => ({
      ...prev,
      transportBookings: prev.transportBookings.map((b) =>
        b.id === bookingId ? { ...b, status } : b
      ),
    }));
  };

  const addVehicle = (vehicle: Omit<Vehicle, "id">) => {
    const spec = VEHICLE_CATEGORIES.find((c) => c.name === vehicle.category);
    setState((prev) => ({
      ...prev,
      vehicles: [
        {
          ...vehicle,
          id: `veh-${Date.now()}`,
          capacityKg: vehicle.capacityKg || spec?.capacityKg || 1000,
          dimensions: vehicle.dimensions || spec?.dimensions || "Standard",
        },
        ...prev.vehicles,
      ],
    }));
  };

  const toggleVehicleAvailability = (vehicleId: string) => {
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) =>
        v.id === vehicleId ? { ...v, isAvailable: !v.isAvailable } : v
      ),
    }));
  };

  const addDriver = (driver: Omit<Driver, "id">) => {
    setState((prev) => ({
      ...prev,
      drivers: [{ ...driver, id: `drv-${Date.now()}` }, ...prev.drivers],
    }));
  };

  const toggleDriverAvailability = (driverId: string) => {
    setState((prev) => ({
      ...prev,
      drivers: prev.drivers.map((d) =>
        d.id === driverId ? { ...d, isAvailable: !d.isAvailable } : d
      ),
    }));
  };

  const updateTransporterProfile = (
    transporterId: string,
    updates: Partial<Transporter>
  ) => {
    setState((prev) => ({
      ...prev,
      transporters: prev.transporters.map((t) =>
        t.id === transporterId ? { ...t, ...updates } : t
      ),
    }));
  };

  // Admin actions
  const updateUserStatus = (userId: string, status: PlatformUser["status"]) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, status } : u)),
    }));
  };

  const updateCourierVerification = (
    partnerId: string,
    verificationStatus: VerificationStatus
  ) => {
    setState((prev) => ({
      ...prev,
      courierPartners: prev.courierPartners.map((p) =>
        p.id === partnerId ? { ...p, verificationStatus } : p
      ),
    }));
  };

  const updateTransporterVerification = (
    transporterId: string,
    verificationStatus: VerificationStatus
  ) => {
    setState((prev) => ({
      ...prev,
      transporters: prev.transporters.map((t) =>
        t.id === transporterId ? { ...t, verificationStatus } : t
      ),
    }));
  };

  const approveRefund = (paymentId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId ? { ...p, status: "REFUNDED" } : p
      ),
    }));
  };

  const updateSubscriptionPlan = (
    planId: string,
    updates: Partial<SubscriptionPlan>
  ) => {
    setState((prev) => ({
      ...prev,
      subscriptionPlans: prev.subscriptionPlans.map((p) =>
        p.id === planId ? { ...p, ...updates } : p
      ),
    }));
  };

  const updatePlatformSettings = (updates: Partial<PlatformSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const resolveSupportTicket = (
    ticketId: string,
    status: SupportTicket["status"],
    resolution?: string
  ) => {
    setState((prev) => ({
      ...prev,
      supportTickets: prev.supportTickets.map((t) =>
        t.id === ticketId
          ? { ...t, status, resolution: resolution ?? t.resolution }
          : t
      ),
    }));
  };

  const submitContactInquiry: PlatformContextValue["submitContactInquiry"] = (
    inquiry
  ) => {
    const item: ContactInquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setInquiries((prev) => [item, ...prev]);
    return item;
  };

  const resetDemoData = () => {
    setState(INITIAL_PLATFORM_STATE);
    setCurrentUserId("usr-cust-1");
    setInquiries([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <PlatformContext.Provider
      value={{
        state,
        currentUser,
        inquiries,
        hydrated,
        loginDemoRole,
        loginWithEmail,
        registerUser,
        logout,
        calculateQuotes,
        createShipmentBooking,
        createBulkShipments,
        addAddress,
        deleteAddress,
        setDefaultAddress,
        createTransportRequest,
        acceptTransportQuotation,
        upgradeSubscription,
        requestRefund,
        createSupportTicket,
        updateCurrentUserProfile,
        acceptCourierRequest,
        rejectCourierRequest,
        updateShipmentStatus,
        addCourierRate,
        toggleCourierRate,
        updateCourierPartnerProfile,
        submitTransportQuotation,
        updateTransportBookingStatus,
        addVehicle,
        toggleVehicleAvailability,
        addDriver,
        toggleDriverAvailability,
        updateTransporterProfile,
        updateUserStatus,
        updateCourierVerification,
        updateTransporterVerification,
        approveRefund,
        updateSubscriptionPlan,
        updatePlatformSettings,
        resolveSupportTicket,
        submitContactInquiry,
        resetDemoData,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within a PlatformProvider");
  }
  return ctx;
}
