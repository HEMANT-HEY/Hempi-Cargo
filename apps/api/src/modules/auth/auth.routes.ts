import { Router } from "express";
import { z } from "zod";
import {
  AuthenticatedRequest,
  authenticateJwt,
  hashPassword,
  signJwtToken,
  validateBody,
  verifyPassword,
} from "../../middleware/auth";
import { platformStore } from "../../store/platformStore";

export const authRouter = Router();

const registerSchema = z.object({
  fullName: z.string().min(2),
  companyName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  password: z.string().min(6),
  role: z.enum(["BUSINESS_CUSTOMER", "COURIER_PARTNER", "TRANSPORTER"]),
  gstNumber: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  serviceAreas: z.array(z.string()).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().min(4).max(8),
});

function sanitizeUser(u: (typeof platformStore.users)[number]) {
  const { passwordHash: _omitted, ...safe } = u;
  return safe;
}

authRouter.post("/register", validateBody(registerSchema), async (req, res) => {
  const body = req.body as z.infer<typeof registerSchema>;
  const exists = platformStore.users.find(
    (u) => u.email.toLowerCase() === body.email.toLowerCase()
  );
  if (exists) {
    return res.status(409).json({ error: "Email is already registered" });
  }

  const passwordHash = await hashPassword(body.password);
  const newId = `usr-${Date.now()}`;
  const newUser = {
    id: newId,
    email: body.email.toLowerCase(),
    phone: body.phone,
    passwordHash,
    fullName: body.fullName,
    companyName: body.companyName,
    role: body.role,
    status:
      body.role === "BUSINESS_CUSTOMER"
        ? ("ACTIVE" as const)
        : ("PENDING_VERIFICATION" as const),
    otpVerified: false,
    gstNumber: body.gstNumber,
    city: body.city,
    state: body.state,
    createdAt: new Date().toISOString(),
  };

  platformStore.users.unshift(newUser);

  if (body.role === "BUSINESS_CUSTOMER") {
    platformStore.customerSubscriptions.unshift({
      id: `sub-${Date.now()}`,
      userId: newId,
      planCode: "BASIC",
      planName: "Basic",
      monthlyPrice: 1499,
      shipmentLimit: 10,
      shipmentsUsed: 0,
      status: "ACTIVE",
      renewalDate: "2027-01-12",
    });
  } else if (body.role === "COURIER_PARTNER") {
    platformStore.courierPartners.unshift({
      id: `cour-${Date.now()}`,
      userId: newId,
      companyName: body.companyName,
      contactName: body.fullName,
      email: newUser.email,
      phone: body.phone,
      gstNumber: body.gstNumber || "PENDING",
      licenseNumber: `LOG-${Math.floor(10000 + Math.random() * 89999)}`,
      serviceLocations: body.serviceAreas?.length ? body.serviceAreas : [body.city],
      verificationStatus: "PENDING",
      rating: 4.5,
      slaScore: 95.0,
      trackingApiDriver: "shipconnect-standard-v1",
      totalDelivered: 0,
      joinedAt: new Date().toISOString().slice(0, 10),
    });
  } else if (body.role === "TRANSPORTER") {
    platformStore.transporters.unshift({
      id: `trans-${Date.now()}`,
      userId: newId,
      companyName: body.companyName,
      contactName: body.fullName,
      email: newUser.email,
      phone: body.phone,
      gstNumber: body.gstNumber || "PENDING",
      permitNumber: `NP-${Math.floor(10000 + Math.random() * 89999)}`,
      operatingRegions: body.serviceAreas?.length ? body.serviceAreas : [body.state],
      verificationStatus: "PENDING",
      rating: 4.5,
      completedTrips: 0,
      joinedAt: new Date().toISOString().slice(0, 10),
    });
  }

  const otpCode = "739201";
  platformStore.otpChallenges.set(newUser.email, {
    email: newUser.email,
    code: otpCode,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  const token = signJwtToken({
    id: newUser.id,
    email: newUser.email,
    role: newUser.role,
    companyName: newUser.companyName,
  });

  return res.status(201).json({
    user: sanitizeUser(newUser),
    token,
    otpRequired: true,
    demoOtpHint: otpCode,
  });
});

authRouter.post("/login", validateBody(loginSchema), async (req, res) => {
  const { email, password } = req.body as z.infer<typeof loginSchema>;
  const user = platformStore.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  if (user.status === "SUSPENDED") {
    return res.status(403).json({ error: "Account suspended by administrator" });
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const otpCode = "482910";
  platformStore.otpChallenges.set(user.email.toLowerCase(), {
    email: user.email.toLowerCase(),
    code: otpCode,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  const token = signJwtToken({
    id: user.id,
    email: user.email,
    role: user.role,
    companyName: user.companyName,
  });

  return res.json({
    user: sanitizeUser(user),
    token,
    otpChallengeSent: true,
    demoOtpHint: otpCode,
  });
});

authRouter.post("/verify-otp", validateBody(verifyOtpSchema), (req, res) => {
  const { email, otp } = req.body as z.infer<typeof verifyOtpSchema>;
  const key = email.toLowerCase();
  const challenge = platformStore.otpChallenges.get(key);

  if (!challenge || challenge.expiresAt < Date.now() || challenge.code !== otp) {
    return res.status(400).json({ error: "Invalid or expired OTP code" });
  }

  const user = platformStore.users.find((u) => u.email.toLowerCase() === key);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  user.otpVerified = true;
  platformStore.otpChallenges.delete(key);

  const token = signJwtToken({
    id: user.id,
    email: user.email,
    role: user.role,
    companyName: user.companyName,
  });

  return res.json({ verified: true, user: sanitizeUser(user), token });
});

authRouter.get("/me", authenticateJwt, (req: AuthenticatedRequest, res) => {
  const user = platformStore.users.find((u) => u.id === req.user?.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json({ user: sanitizeUser(user) });
});
