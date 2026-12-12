import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { ZodSchema } from "zod";
import { env } from "../config/env";

export type UserRole =
  | "BUSINESS_CUSTOMER"
  | "COURIER_PARTNER"
  | "TRANSPORTER"
  | "SUPER_ADMIN";

export interface JwtPayload {
  id: string;
  email: string;
  role: UserRole;
  companyName: string;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function signJwtToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

export function authenticateJwt(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required: missing bearer token" });
  }

  try {
    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired authentication token" });
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: requires role ${allowedRoles.join(" or ")}`,
      });
    }
    return next();
  };
}

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parsed.error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
      });
    }
    req.body = parsed.data;
    return next();
  };
}

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  "text/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/pdf",
  "image/png",
  "image/jpeg",
]);

export function validateDocumentUpload(
  mimeType: string,
  sizeBytes: number,
  maxBytes = 5 * 1024 * 1024
): { ok: boolean; error?: string } {
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(mimeType)) {
    return { ok: false, error: `Unsupported file MIME type: ${mimeType}` };
  }
  if (sizeBytes <= 0 || sizeBytes > maxBytes) {
    return {
      ok: false,
      error: `File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB`,
    };
  }
  return { ok: true };
}
