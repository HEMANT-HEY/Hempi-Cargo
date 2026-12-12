import bcrypt from "bcryptjs";
import {
  AddressRecord,
  CourierPartnerRecord,
  CourierRateRecord,
  CustomerSubscriptionRecord,
  DeliveryType,
  DriverRecord,
  InvoiceRecord,
  NotificationRecord,
  PaymentRecord,
  PlatformSettingsRecord,
  ShipmentRecord,
  ShipmentStatus,
  StoredUser,
  SubscriptionPlanRecord,
  SupportTicketRecord,
  TransportBookingRecord,
  TransportQuotationRecord,
  TransporterRecord,
  VehicleCategory,
  VehicleRecord,
} from "../types/domain";
import { s3Service } from "../integrations";

const DEMO_PASSWORD_HASH = bcrypt.hashSync("ShipConnect@2026", 8);

export interface OtpChallenge {
  email: string;
  code: string;
  expiresAt: number;
}

export class PlatformStore {
  users: StoredUser[] = [];
  addresses: AddressRecord[] = [];
  courierPartners: CourierPartnerRecord[] = [];
  courierRates: CourierRateRecord[] = [];
  shipments: ShipmentRecord[] = [];
  transporters: TransporterRecord[] = [];
  vehicles: VehicleRecord[] = [];
  drivers: DriverRecord[] = [];
  transportBookings: TransportBookingRecord[] = [];
  transportQuotations: TransportQuotationRecord[] = [];
  payments: PaymentRecord[] = [];
  invoices: InvoiceRecord[] = [];
  subscriptionPlans: SubscriptionPlanRecord[] = [];
  customerSubscriptions: CustomerSubscriptionRecord[] = [];
  supportTickets: SupportTicketRecord[] = [];
  notifications: NotificationRecord[] = [];
  settings!: PlatformSettingsRecord;
  otpChallenges = new Map<string, OtpChallenge>();

  constructor() {
    this.reset();
  }

  reset() {
    this.otpChallenges.clear();
    this.users = [
      {
        id: "usr-cust-1",
        email: "ops@apexindustrial.in",
        phone: "+91 98201 44510",
        passwordHash: DEMO_PASSWORD_HASH,
        fullName: "Rohan Mehta",
        companyName: "Apex Industrial Supplies Pvt Ltd",
        role: "BUSINESS_CUSTOMER",
        status: "ACTIVE",
        otpVerified: true,
        gstNumber: "27AABCA9021K1Z5",
        city: "Mumbai",
        state: "Maharashtra",
        createdAt: "2026-01-12T09:30:00Z",
      },
      {
        id: "usr-cust-2",
        email: "supply@novamedpharma.in",
        phone: "+91 98450 22319",
        passwordHash: DEMO_PASSWORD_HASH,
        fullName: "Ananya Rao",
        companyName: "NovaMed Pharma Distributors",
        role: "BUSINESS_CUSTOMER",
        status: "ACTIVE",
        otpVerified: true,
        gstNumber: "29AAACN4482L1Z2",
        city: "Bengaluru",
        state: "Karnataka",
        createdAt: "2026-02-04T11:15:00Z",
      },
      {
        id: "usr-cour-1",
        email: "dispatch@velocityxpress.in",
        phone: "+91 98111 77602",
        passwordHash: DEMO_PASSWORD_HASH,
        fullName: "Vikram Khanna",
        companyName: "VelocityXpress Logistics",
        role: "COURIER_PARTNER",
        status: "ACTIVE",
        otpVerified: true,
        gstNumber: "07AAACV3321M1Z8",
        city: "New Delhi",
        state: "Delhi",
        createdAt: "2026-01-05T08:00:00Z",
      },
      {
        id: "usr-cour-2",
        email: "ops@swiftroute.co.in",
        phone: "+91 98204 88190",
        passwordHash: DEMO_PASSWORD_HASH,
        fullName: "Priya Deshmukh",
        companyName: "SwiftRoute B2B Couriers",
        role: "COURIER_PARTNER",
        status: "ACTIVE",
        otpVerified: true,
        gstNumber: "27AABCS8823P1Z1",
        city: "Pune",
        state: "Maharashtra",
        createdAt: "2026-01-18T10:20:00Z",
      },
      {
        id: "usr-cour-3",
        email: "admin@meridiancargo.in",
        phone: "+91 99001 55412",
        passwordHash: DEMO_PASSWORD_HASH,
        fullName: "Karthik Nair",
        companyName: "Meridian Air & Surface Cargo",
        role: "COURIER_PARTNER",
        status: "PENDING_VERIFICATION",
        otpVerified: true,
        gstNumber: "33AAACM7712Q1Z4",
        city: "Chennai",
        state: "Tamil Nadu",
        createdAt: "2026-11-29T14:00:00Z",
      },
      {
        id: "usr-trans-1",
        email: "fleet@bharatfreight.in",
        phone: "+91 98765 11209",
        passwordHash: DEMO_PASSWORD_HASH,
        fullName: "Harpreet Singh",
        companyName: "Bharat Freight Carriers",
        role: "TRANSPORTER",
        status: "ACTIVE",
        otpVerified: true,
        gstNumber: "07AAACB5510R1Z9",
        city: "Gurugram",
        state: "Haryana",
        createdAt: "2026-01-20T09:00:00Z",
      },
      {
        id: "usr-trans-2",
        email: "bookings@deccanhaulage.in",
        phone: "+91 98490 66341",
        passwordHash: DEMO_PASSWORD_HASH,
        fullName: "Suresh Reddy",
        companyName: "Deccan Heavy Haulage",
        role: "TRANSPORTER",
        status: "ACTIVE",
        otpVerified: true,
        gstNumber: "36AAACD9981K1Z3",
        city: "Hyderabad",
        state: "Telangana",
        createdAt: "2026-02-14T13:10:00Z",
      },
      {
        id: "usr-admin-1",
        email: "admin@shipconnect.io",
        phone: "+91 99999 00001",
        passwordHash: DEMO_PASSWORD_HASH,
        fullName: "Siddharth Verma",
        companyName: "ShipConnect HQ",
        role: "SUPER_ADMIN",
        status: "ACTIVE",
        otpVerified: true,
        city: "Mumbai",
        state: "Maharashtra",
        createdAt: "2026-01-01T00:00:00Z",
      },
    ];

    this.addresses = [
      {
        id: "addr-1",
        userId: "usr-cust-1",
        label: "Andheri Central Warehouse",
        contactName: "Rohan Mehta",
        contactPhone: "+91 98201 44510",
        addressLine: "Plot 42, MIDC Central Road, Andheri East",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400093",
        isDefault: true,
      },
      {
        id: "addr-2",
        userId: "usr-cust-1",
        label: "Bhiwandi Fulfillment Hub",
        contactName: "Deepak Joshi",
        contactPhone: "+91 98201 44588",
        addressLine: "Gala 14, Arihant Logistics Park, Mankoli Naka",
        city: "Bhiwandi",
        state: "Maharashtra",
        pincode: "421302",
        isDefault: false,
      },
    ];

    this.courierPartners = [
      {
        id: "cour-1",
        userId: "usr-cour-1",
        companyName: "VelocityXpress Logistics",
        contactName: "Vikram Khanna",
        email: "dispatch@velocityxpress.in",
        phone: "+91 98111 77602",
        gstNumber: "07AAACV3321M1Z8",
        licenseNumber: "DL-LOG-2024-9812",
        serviceLocations: ["Mumbai", "Delhi", "Bengaluru", "Pune", "Ahmedabad", "Jaipur"],
        verificationStatus: "VERIFIED",
        rating: 4.8,
        slaScore: 98.2,
        trackingApiDriver: "velocity-webhook-v2",
        totalDelivered: 1842,
        joinedAt: "2026-01-05",
      },
      {
        id: "cour-2",
        userId: "usr-cour-2",
        companyName: "SwiftRoute B2B Couriers",
        contactName: "Priya Deshmukh",
        email: "ops@swiftroute.co.in",
        phone: "+91 98204 88190",
        gstNumber: "27AABCS8823P1Z1",
        licenseNumber: "MH-COUR-2025-4410",
        serviceLocations: ["Mumbai", "Pune", "Bengaluru", "Hyderabad", "Chennai", "Surat"],
        verificationStatus: "VERIFIED",
        rating: 4.6,
        slaScore: 95.9,
        trackingApiDriver: "swiftroute-rest-v1",
        totalDelivered: 1290,
        joinedAt: "2026-01-18",
      },
      {
        id: "cour-3",
        userId: "usr-cour-3",
        companyName: "Meridian Air & Surface Cargo",
        contactName: "Karthik Nair",
        email: "admin@meridiancargo.in",
        phone: "+91 99001 55412",
        gstNumber: "33AAACM7712Q1Z4",
        licenseNumber: "TN-AIR-2026-1120",
        serviceLocations: ["Chennai", "Bengaluru", "Hyderabad", "Kolkata", "Mumbai"],
        verificationStatus: "PENDING",
        rating: 4.4,
        slaScore: 94.0,
        trackingApiDriver: "meridian-polling-v1",
        totalDelivered: 310,
        joinedAt: "2026-11-29",
      },
    ];

    this.courierRates = [
      {
        id: "rate-1",
        courierPartnerId: "cour-1",
        zoneName: "National Metro Corridor",
        originCity: "All Cities",
        destinationCity: "All Cities",
        deliveryType: "STANDARD",
        baseRate: 180,
        perKgRate: 42,
        minWeightKg: 0.5,
        maxWeightKg: 500,
        estimatedDays: 4,
        isActive: true,
      },
      {
        id: "rate-2",
        courierPartnerId: "cour-1",
        zoneName: "Air Priority Express",
        originCity: "All Cities",
        destinationCity: "All Cities",
        deliveryType: "EXPRESS",
        baseRate: 340,
        perKgRate: 78,
        minWeightKg: 0.5,
        maxWeightKg: 250,
        estimatedDays: 2,
        isActive: true,
      },
      {
        id: "rate-3",
        courierPartnerId: "cour-2",
        zoneName: "Surface Economy B2B",
        originCity: "All Cities",
        destinationCity: "All Cities",
        deliveryType: "STANDARD",
        baseRate: 150,
        perKgRate: 36,
        minWeightKg: 0.5,
        maxWeightKg: 1000,
        estimatedDays: 5,
        isActive: true,
      },
      {
        id: "rate-4",
        courierPartnerId: "cour-2",
        zoneName: "Next-Day Business Express",
        originCity: "All Cities",
        destinationCity: "All Cities",
        deliveryType: "EXPRESS",
        baseRate: 390,
        perKgRate: 85,
        minWeightKg: 0.5,
        maxWeightKg: 200,
        estimatedDays: 1,
        isActive: true,
      },
    ];

    this.shipments = [
      {
        id: "shp-1",
        trackingNumber: "SHP84920144",
        bookingReference: "BK-401920",
        customerId: "usr-cust-1",
        customerCompany: "Apex Industrial Supplies Pvt Ltd",
        courierPartnerId: "cour-1",
        courierCompanyName: "VelocityXpress Logistics",
        pickupAddress: "Plot 42, MIDC Central Road, Andheri East, Mumbai 400093",
        deliveryAddress: "Unit 8, 3rd Phase Peenya Industrial Area, Bengaluru 560058",
        originCity: "Mumbai",
        destinationCity: "Bengaluru",
        senderName: "Rohan Mehta",
        senderMobile: "+91 98201 44510",
        receiverName: "Mahesh Kulkarni",
        receiverMobile: "+91 98451 90876",
        packageType: "Industrial Valves Box",
        weightKg: 18.5,
        lengthCm: 50,
        widthCm: 40,
        heightCm: 35,
        deliveryType: "EXPRESS",
        pickupDate: "2026-12-09",
        estimatedCost: 1783,
        gstAmount: 321,
        totalAmount: 2104,
        commissionAmount: 143,
        status: "IN_TRANSIT",
        labelS3Key: s3Service.buildObjectKey("labels", "SHP84920144.pdf"),
        createdAt: "2026-12-08T10:15:00Z",
        trackingEvents: [
          {
            id: "evt-101",
            status: "BOOKING_CONFIRMED",
            location: "Mumbai, MH",
            remarks: "Booking confirmed & airway bill generated",
            source: "SYSTEM",
            timestamp: "2026-12-08T10:16:00Z",
          },
          {
            id: "evt-102",
            status: "IN_TRANSIT",
            location: "Pune Expressway Linehaul",
            remarks: "Departed origin gateway towards Bengaluru Hub",
            source: "CARRIER_API",
            timestamp: "2026-12-10T03:40:00Z",
          },
        ],
      },
      {
        id: "shp-2",
        trackingNumber: "SHP77310982",
        bookingReference: "BK-401885",
        customerId: "usr-cust-1",
        customerCompany: "Apex Industrial Supplies Pvt Ltd",
        courierPartnerId: "cour-2",
        courierCompanyName: "SwiftRoute B2B Couriers",
        pickupAddress: "Gala 14, Arihant Logistics Park, Bhiwandi 421302",
        deliveryAddress: "Sector 18 Industrial Estate, Gurugram 122015",
        originCity: "Bhiwandi",
        destinationCity: "Gurugram",
        senderName: "Deepak Joshi",
        senderMobile: "+91 98201 44588",
        receiverName: "Amitabh Sharma",
        receiverMobile: "+91 98102 67112",
        packageType: "Electrical Switchgear",
        weightKg: 32,
        lengthCm: 65,
        widthCm: 50,
        heightCm: 45,
        deliveryType: "STANDARD",
        pickupDate: "2026-12-04",
        estimatedCost: 1302,
        gstAmount: 234,
        totalAmount: 1536,
        commissionAmount: 104,
        status: "DELIVERED",
        createdAt: "2026-12-03T09:00:00Z",
        trackingEvents: [
          {
            id: "evt-201",
            status: "BOOKING_CONFIRMED",
            location: "Bhiwandi, MH",
            remarks: "Order verified and scheduled",
            source: "SYSTEM",
            timestamp: "2026-12-03T09:05:00Z",
          },
          {
            id: "evt-207",
            status: "DELIVERED",
            location: "Sector 18, Gurugram",
            remarks: "Signed POD received by Amitabh Sharma",
            source: "COURIER_PARTNER",
            timestamp: "2026-12-07T14:50:00Z",
          },
        ],
      },
      {
        id: "shp-3",
        trackingNumber: "PENDING-ASSIGN",
        bookingReference: "BK-402011",
        customerId: "usr-cust-1",
        customerCompany: "Apex Industrial Supplies Pvt Ltd",
        courierPartnerId: "cour-1",
        courierCompanyName: "VelocityXpress Logistics",
        pickupAddress: "Plot 42, MIDC Central Road, Andheri East, Mumbai 400093",
        deliveryAddress: "48 Ambattur Industrial Estate, Chennai 600058",
        originCity: "Mumbai",
        destinationCity: "Chennai",
        senderName: "Rohan Mehta",
        senderMobile: "+91 98201 44510",
        receiverName: "Senthil Kumar",
        receiverMobile: "+91 98400 71234",
        packageType: "Precision CNC Tooling",
        weightKg: 12,
        lengthCm: 40,
        widthCm: 35,
        heightCm: 30,
        deliveryType: "EXPRESS",
        pickupDate: "2026-12-13",
        estimatedCost: 1276,
        gstAmount: 230,
        totalAmount: 1506,
        commissionAmount: 102,
        status: "BOOKING_CONFIRMED",
        createdAt: "2026-12-12T05:10:00Z",
        trackingEvents: [
          {
            id: "evt-301",
            status: "BOOKING_CONFIRMED",
            location: "Mumbai, MH",
            remarks: "Awaiting courier partner pickup confirmation",
            source: "SYSTEM",
            timestamp: "2026-12-12T05:10:00Z",
          },
        ],
      },
    ];

    this.transporters = [
      {
        id: "trans-1",
        userId: "usr-trans-1",
        companyName: "Bharat Freight Carriers",
        contactName: "Harpreet Singh",
        email: "fleet@bharatfreight.in",
        phone: "+91 98765 11209",
        gstNumber: "07AAACB5510R1Z9",
        permitNumber: "NP-IND-2023-7741",
        operatingRegions: ["North India", "West India", "Maharashtra", "Delhi NCR", "Gujarat"],
        verificationStatus: "VERIFIED",
        rating: 4.8,
        completedTrips: 412,
        joinedAt: "2026-01-20",
      },
      {
        id: "trans-2",
        userId: "usr-trans-2",
        companyName: "Deccan Heavy Haulage",
        contactName: "Suresh Reddy",
        email: "bookings@deccanhaulage.in",
        phone: "+91 98490 66341",
        gstNumber: "36AAACD9981K1Z3",
        permitNumber: "NP-IND-2024-8829",
        operatingRegions: ["South India", "Maharashtra", "Telangana", "Karnataka", "Tamil Nadu"],
        verificationStatus: "VERIFIED",
        rating: 4.7,
        completedTrips: 298,
        joinedAt: "2026-02-14",
      },
    ];

    this.vehicles = [
      {
        id: "veh-1",
        transporterId: "trans-1",
        category: "14 Feet Truck",
        registrationNumber: "HR-55-AN-4821",
        capacityKg: 4000,
        dimensions: "14 ft × 6.5 ft × 6.5 ft",
        insuranceExpiry: "2027-06-30",
        isAvailable: true,
      },
      {
        id: "veh-4",
        transporterId: "trans-2",
        category: "Container Truck",
        registrationNumber: "TS-09-UC-7740",
        capacityKg: 14000,
        dimensions: "32 ft × 8 ft × 8 ft",
        insuranceExpiry: "2027-09-12",
        isAvailable: true,
      },
    ];

    this.drivers = [
      {
        id: "drv-1",
        transporterId: "trans-1",
        vehicleId: "veh-1",
        fullName: "Gurpreet Gill",
        phone: "+91 98114 22019",
        licenseNumber: "HR06-20190044121",
        isAvailable: true,
      },
      {
        id: "drv-3",
        transporterId: "trans-2",
        vehicleId: "veh-4",
        fullName: "Venkatesh Naik",
        phone: "+91 98492 51108",
        licenseNumber: "TS09-20180071203",
        isAvailable: true,
      },
    ];

    this.transportBookings = [
      {
        id: "tb-1",
        bookingReference: "TR-908112",
        customerId: "usr-cust-1",
        customerCompany: "Apex Industrial Supplies Pvt Ltd",
        vehicleCategory: "14 Feet Truck",
        originCity: "Mumbai",
        destinationCity: "Pune",
        pickupAddress: "Plot 42, MIDC Central Road, Andheri East, Mumbai",
        deliveryAddress: "Chakan MIDC Phase II, Pune",
        loadDescription: "12 Palletized Hydraulic Pump Units",
        loadWeightKg: 3400,
        scheduledDate: "2026-12-15",
        budgetHint: 9500,
        status: "QUOTED",
        createdAt: "2026-12-11T10:00:00Z",
      },
    ];

    this.transportQuotations = [
      {
        id: "tq-1",
        transportBookingId: "tb-1",
        transporterId: "trans-1",
        transporterName: "Bharat Freight Carriers",
        transporterRating: 4.8,
        vehicleId: "veh-1",
        vehicleReg: "HR-55-AN-4821",
        driverId: "drv-1",
        driverName: "Gurpreet Gill",
        quotedAmount: 8900,
        estimatedHours: 6,
        notes: "GPS-enabled 14ft closed body truck ready at Navi Mumbai depot.",
        status: "PENDING",
        createdAt: "2026-12-11T12:15:00Z",
      },
    ];

    this.payments = [
      {
        id: "pay-1",
        userId: "usr-cust-1",
        customerCompany: "Apex Industrial Supplies Pvt Ltd",
        bookingReference: "BK-401920",
        razorpayOrderId: "order_RZP901241",
        razorpayPaymentId: "pay_RZP901288",
        amount: 2104,
        currency: "INR",
        method: "CORPORATE_CARD",
        status: "CAPTURED",
        createdAt: "2026-12-08T10:15:00Z",
      },
    ];

    this.invoices = [
      {
        id: "inv-1",
        invoiceNumber: "INV-SC-2026-0841",
        userId: "usr-cust-1",
        customerCompany: "Apex Industrial Supplies Pvt Ltd",
        customerGstin: "27AABCA9021K1Z5",
        bookingReference: "BK-401920",
        description: "Express Courier Shipment Mumbai → Bengaluru (18.5 kg)",
        subtotal: 1783,
        gstRate: 18,
        cgst: 160.5,
        sgst: 160.5,
        totalAmount: 2104,
        issuedAt: "2026-12-08T10:16:00Z",
      },
    ];

    this.subscriptionPlans = [
      {
        id: "plan-basic",
        code: "BASIC",
        name: "Basic",
        tagline: "For growing SMBs starting B2B dispatches",
        monthlyPrice: 1499,
        shipmentLimit: 10,
        features: ["10 shipments/month", "Standard dashboard", "Basic tracking"],
      },
      {
        id: "plan-pro",
        code: "PROFESSIONAL",
        name: "Professional",
        tagline: "Built for high-volume regional & national shippers",
        monthlyPrice: 4999,
        shipmentLimit: 200,
        highlighted: true,
        features: [
          "200 shipments/month",
          "Bulk shipment upload",
          "Advanced reports",
          "Priority support",
        ],
      },
      {
        id: "plan-ent",
        code: "ENTERPRISE",
        name: "Enterprise",
        tagline: "Custom SLAs & negotiated contracts for supply chains",
        monthlyPrice: 14999,
        shipmentLimit: null,
        features: [
          "Custom shipment limits",
          "Dedicated account manager",
          "Negotiated shipping rates",
          "Business contracts",
          "Advanced analytics",
        ],
      },
    ];

    this.customerSubscriptions = [
      {
        id: "sub-1",
        userId: "usr-cust-1",
        planCode: "PROFESSIONAL",
        planName: "Professional",
        monthlyPrice: 4999,
        shipmentLimit: 200,
        shipmentsUsed: 46,
        status: "ACTIVE",
        renewalDate: "2027-01-01",
      },
    ];

    this.supportTickets = [
      {
        id: "tkt-1",
        ticketCode: "SUP-3091",
        userId: "usr-cust-1",
        userName: "Rohan Mehta",
        companyName: "Apex Industrial Supplies Pvt Ltd",
        subject: "Need early dock pickup window for Bhiwandi hub",
        category: "SHIPMENT_DELAY",
        priority: "HIGH",
        status: "IN_PROGRESS",
        description: "Please coordinate with VelocityXpress before 11:30 AM IST.",
        createdAt: "2026-12-10T08:40:00Z",
      },
    ];

    this.notifications = [];

    this.settings = {
      courierCommissionPct: 8,
      transportCommissionPct: 6,
      gstRatePct: 18,
      serviceCategories: [
        "B2B Express Air",
        "Surface Parcel & PTL",
        "Cold-Chain Medical",
        "Full Truckload (FTL)",
        "Containerized Linehaul",
      ],
      autoApproveVerifiedGst: false,
      supportEmail: "enterprise-support@shipconnect.io",
      supportPhone: "+91 22 4890 7700",
    };
  }

  calculateChargeableWeight(
    actualKg: number,
    lengthCm: number,
    widthCm: number,
    heightCm: number
  ): number {
    const vol = (lengthCm * widthCm * heightCm) / 5000;
    return Math.max(actualKg, Number(vol.toFixed(2)), 0.5);
  }

  calculateCourierQuotes(params: {
    weightKg: number;
    lengthCm: number;
    widthCm: number;
    heightCm: number;
    deliveryType: DeliveryType;
  }) {
    const cw = this.calculateChargeableWeight(
      params.weightKg,
      params.lengthCm,
      params.widthCm,
      params.heightCm
    );
    const gstRate = this.settings.gstRatePct / 100;

    return this.courierRates
      .filter((r) => r.isActive && r.deliveryType === params.deliveryType)
      .filter((r) => cw >= r.minWeightKg && cw <= r.maxWeightKg)
      .map((r) => {
        const partner = this.courierPartners.find(
          (p) =>
            p.id === r.courierPartnerId && p.verificationStatus === "VERIFIED"
        );
        if (!partner) return null;
        const baseAmount = Math.round(r.baseRate + cw * r.perKgRate);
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
          chargeableWeightKg: cw,
          baseAmount,
          gstAmount,
          totalAmount: baseAmount + gstAmount,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.totalAmount - b.totalAmount);
  }
}

export const platformStore = new PlatformStore();
