import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "shipconnect-dev-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  otpExpiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES ?? 10),
  razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? "rzp_test_shipconnect_demo",
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? "rzp_test_secret_demo",
  razorpayWebhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? "rzp_webhook_secret_demo",
  googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY ?? "",
  fcmProjectId: process.env.FCM_PROJECT_ID ?? "",
  awsRegion: process.env.AWS_REGION ?? "ap-south-1",
  awsS3Bucket: process.env.AWS_S3_BUCKET ?? "shipconnect-documents",
};
