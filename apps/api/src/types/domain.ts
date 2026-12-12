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

export type VehicleCategory =
  | "Tata Ace"
  | "Pickup Truck"
  | "Mini Truck"
  | "14 Feet Truck"
  | "17 Feet Truck"
  | "20 Feet Truck"
  | "Container Truck";

export interface StoredUser {
  id: string;
  email: string;
  phone: string;
  passwordHash: string;
  fullName: string;
  companyName: string;
  role: UserRole;
  status: AccountStatus;
  otpVerified: boolean;
  gstNumber?: string;
  city: string;
  state: string;
  createdAt: string;
}

export interface CourierPartnerRecord {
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

export interface CourierRateRecord {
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

export interface TrackingEventRecord {
  id: string;
  status: ShipmentStatus;
  location: string;
  remarks: string;
  source: "SYSTEM" | "COURIER_PARTNER" | "CARRIER_API";
  timestamp: string;
}

export interface ShipmentRecord {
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
  labelS3Key?: string;
  createdAt: string;
  trackingEvents: TrackingEventRecord[];
}

export interface TransporterRecord {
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

export interface VehicleRecord {
  id: string;
  transporterId: string;
  category: VehicleCategory;
  registrationNumber: string;
  capacityKg: number;
  dimensions: string;
  insuranceExpiry: string;
  isAvailable: boolean;
}

export interface DriverRecord {
  id: string;
  transporterId: string;
  vehicleId?: string;
  fullName: string;
  phone: string;
  licenseNumber: string;
  isAvailable: boolean;
}

export interface TransportBookingRecord {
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
  status:
    | "OPEN_FOR_QUOTES"
    | "QUOTED"
    | "CONFIRMED"
    | "IN_TRANSIT"
    | "DELIVERED"
    | "CANCELLED";
  selectedTransporterId?: string;
  selectedTransporterName?: string;
  acceptedAmount?: number;
  createdAt: string;
}

export interface TransportQuotationRecord {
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
  pdfS3Key?: string;
  issuedAt: string;
}

export interface SubscriptionPlanRecord {
  id: string;
  code: "BASIC" | "PROFESSIONAL" | "ENTERPRISE";
  name: string;
  tagline: string;
  monthlyPrice: number;
  shipmentLimit: number | null;
  features: string[];
  highlighted?: boolean;
}

export interface CustomerSubscriptionRecord {
  id: string;
  userId: string;
  planCode: "BASIC" | "PROFESSIONAL" | "ENTERPRISE";
  planName: string;
  monthlyPrice: number;
  shipmentLimit: number | null;
  shipmentsUsed: number;
  status: "ACTIVE" | "CANCELLED";
  renewalDate: string;
}

export interface AddressRecord {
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

export interface SupportTicketRecord {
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

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  body: string;
  channel: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformSettingsRecord {
  courierCommissionPct: number;
  transportCommissionPct: number;
  gstRatePct: number;
  serviceCategories: string[];
  autoApproveVerifiedGst: boolean;
  supportEmail: string;
  supportPhone: string;
}
