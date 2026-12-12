export type UserRole =
  | "BUSINESS_CUSTOMER"
  | "COURIER_PARTNER"
  | "TRANSPORTER"
  | "SUPER_ADMIN";

export type AccountStatus = "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED" | "REJECTED";
export type VerificationStatus = "VERIFIED" | "PENDING" | "REJECTED";
export type DeliveryType = "STANDARD" | "EXPRESS";

export type ShipmentStatus =
  | "BOOKING_CONFIRMED"
  | "PICKUP_SCHEDULED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "ARRIVED_AT_HUB"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "DELIVERY_FAILED"
  | "RETURNED";

export const SHIPMENT_STATUS_ORDER: ShipmentStatus[] = [
  "BOOKING_CONFIRMED",
  "PICKUP_SCHEDULED",
  "PICKED_UP",
  "IN_TRANSIT",
  "ARRIVED_AT_HUB",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  BOOKING_CONFIRMED: "Booking Confirmed",
  PICKUP_SCHEDULED: "Pickup Scheduled",
  PICKED_UP: "Picked Up",
  IN_TRANSIT: "In Transit",
  ARRIVED_AT_HUB: "Arrived at Hub",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  DELIVERY_FAILED: "Delivery Failed",
  RETURNED: "Returned",
};

export type VehicleCategory =
  | "Tata Ace"
  | "Pickup Truck"
  | "Mini Truck"
  | "14 Feet Truck"
  | "17 Feet Truck"
  | "20 Feet Truck"
  | "Container Truck";

export const VEHICLE_CATEGORIES: {
  name: VehicleCategory;
  capacityKg: number;
  dimensions: string;
  baseFarePerKm: number;
  idealFor: string;
}[] = [
  {
    name: "Tata Ace",
    capacityKg: 750,
    dimensions: "7.2 ft × 4.9 ft × 4 ft",
    baseFarePerKm: 24,
    idealFor: "Intra-city light parcels & retail distribution",
  },
  {
    name: "Pickup Truck",
    capacityKg: 1250,
    dimensions: "8 ft × 5 ft × 4.5 ft",
    baseFarePerKm: 28,
    idealFor: "E-commerce hub runs & FMCG crates",
  },
  {
    name: "Mini Truck",
    capacityKg: 2500,
    dimensions: "10 ft × 5.5 ft × 5.5 ft",
    baseFarePerKm: 35,
    idealFor: "Regional wholesale & industrial spares",
  },
  {
    name: "14 Feet Truck",
    capacityKg: 4000,
    dimensions: "14 ft × 6.5 ft × 6.5 ft",
    baseFarePerKm: 44,
    idealFor: "Inter-city palletized B2B cargo",
  },
  {
    name: "17 Feet Truck",
    capacityKg: 5500,
    dimensions: "17 ft × 7 ft × 7 ft",
    baseFarePerKm: 52,
    idealFor: "Medium manufacturing & appliance freight",
  },
  {
    name: "20 Feet Truck",
    capacityKg: 7500,
    dimensions: "20 ft × 7.5 ft × 7.5 ft",
    baseFarePerKm: 64,
    idealFor: "Bulk warehouse transfers & FTL corridors",
  },
  {
    name: "Container Truck",
    capacityKg: 14000,
    dimensions: "32 ft × 8 ft × 8 ft",
    baseFarePerKm: 85,
    idealFor: "High-value weatherproof national linehaul",
  },
];

export type SubscriptionPlanCode = "BASIC" | "PROFESSIONAL" | "ENTERPRISE";

export interface PlatformUser {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  companyName: string;
  role: UserRole;
  status: AccountStatus;
  gstNumber?: string;
  city: string;
  state: string;
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  label: string;
  contactName: string;
  contactPhone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface CourierPartner {
  id: string;
  userId: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  gstNumber: string;
  licenseNumber: string;
  serviceLocations: string[];
  verificationStatus: VerificationStatus;
  rating: number;
  slaScore: number;
  trackingApiDriver: string;
  totalDelivered: number;
  joinedAt: string;
}

export interface CourierRate {
  id: string;
  courierPartnerId: string;
  zoneName: string;
  originCity: string;
  destinationCity: string;
  deliveryType: DeliveryType;
  baseRate: number;
  perKgRate: number;
  minWeightKg: number;
  maxWeightKg: number;
  estimatedDays: number;
  isActive: boolean;
}

export interface TrackingEvent {
  id: string;
  status: ShipmentStatus;
  location: string;
  remarks: string;
  source: "SYSTEM" | "COURIER_PARTNER" | "CARRIER_API";
  timestamp: string;
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  bookingReference: string;
  customerId: string;
  customerCompany: string;
  courierPartnerId: string | null;
  courierCompanyName: string;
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
  estimatedCost: number;
  gstAmount: number;
  totalAmount: number;
  commissionAmount: number;
  status: ShipmentStatus;
  bulkBatchId?: string;
  createdAt: string;
  trackingEvents: TrackingEvent[];
}

export interface Transporter {
  id: string;
  userId: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  gstNumber: string;
  permitNumber: string;
  operatingRegions: string[];
  verificationStatus: VerificationStatus;
  rating: number;
  completedTrips: number;
  joinedAt: string;
}

export interface Vehicle {
  id: string;
  transporterId: string;
  category: VehicleCategory;
  registrationNumber: string;
  capacityKg: number;
  dimensions: string;
  insuranceExpiry: string;
  isAvailable: boolean;
}

export interface Driver {
  id: string;
  transporterId: string;
  vehicleId?: string;
  fullName: string;
  phone: string;
  licenseNumber: string;
  isAvailable: boolean;
}

export type TransportBookingStatus =
  | "OPEN_FOR_QUOTES"
  | "QUOTED"
  | "CONFIRMED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "CANCELLED";

export interface TransportQuotation {
  id: string;
  transportBookingId: string;
  transporterId: string;
  transporterName: string;
  transporterRating: number;
  vehicleId: string;
  vehicleReg: string;
  driverId: string;
  driverName: string;
  quotedAmount: number;
  estimatedHours: number;
  notes: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
}

export interface TransportBooking {
  id: string;
  bookingReference: string;
  customerId: string;
  customerCompany: string;
  vehicleCategory: VehicleCategory;
  originCity: string;
  destinationCity: string;
  pickupAddress: string;
  deliveryAddress: string;
  loadDescription: string;
  loadWeightKg: number;
  scheduledDate: string;
  budgetHint: number;
  status: TransportBookingStatus;
  selectedTransporterId?: string;
  selectedTransporterName?: string;
  acceptedAmount?: number;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  customerCompany: string;
  bookingReference?: string;
  subscriptionName?: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amount: number;
  currency: "INR";
  method: "UPI" | "NETBANKING" | "CORPORATE_CARD" | "RAZORPAY";
  status: "CAPTURED" | "PENDING" | "REFUND_REQUESTED" | "REFUNDED";
  createdAt: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  userId: string;
  customerCompany: string;
  customerGstin: string;
  bookingReference: string;
  description: string;
  subtotal: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
  issuedAt: string;
}

export interface SubscriptionPlan {
  id: string;
  code: SubscriptionPlanCode;
  name: string;
  tagline: string;
  monthlyPrice: number;
  shipmentLimit: number | null; // null = Custom / Unlimited
  features: string[];
  highlighted?: boolean;
}

export interface CustomerSubscription {
  id: string;
  userId: string;
  planCode: SubscriptionPlanCode;
  planName: string;
  monthlyPrice: number;
  shipmentLimit: number | null;
  shipmentsUsed: number;
  status: "ACTIVE" | "CANCELLED";
  renewalDate: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  userId: string;
  userName: string;
  companyName: string;
  subject: string;
  category: "SHIPMENT_DELAY" | "BILLING_DISPUTE" | "PARTNER_COMPLAINT" | "TECHNICAL";
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  description: string;
  resolution?: string;
  createdAt: string;
}

export interface PlatformSettings {
  courierCommissionPct: number;
  transportCommissionPct: number;
  gstRatePct: number;
  serviceCategories: string[];
  autoApproveVerifiedGst: boolean;
  supportEmail: string;
  supportPhone: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  createdAt: string;
}
