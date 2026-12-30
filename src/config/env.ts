import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().default("file:./dev.db"),
  NEXT_PUBLIC_APP_URL: z.string().default("http://localhost:3000"),
  JWT_SECRET: z
    .string()
    .min(16)
    .default("masterclass_hub_super_secret_jwt_key_2026_secure"),
  QR_HMAC_SECRET: z
    .string()
    .min(16)
    .default("masterclass_hub_qr_hmac_anti_fraud_secret_key_2026"),
  ACTIVE_PAYMENT_PROVIDER: z
    .enum(["SANDBOX_MOCK", "FAPSHI", "MONEYFUSION", "DIRECT_MOMO"])
    .default("SANDBOX_MOCK"),
  DEFAULT_CURRENCY: z.enum(["XAF", "XOF", "EUR", "USD"]).default("XAF"),
  RESERVATION_HOLD_MINUTES: z.coerce.number().int().positive().default(20),
  FAPSHI_API_USER: z.string().optional().default(""),
  FAPSHI_API_KEY: z.string().optional().default(""),
  FAPSHI_ENV: z.enum(["sandbox", "live"]).optional().default("sandbox"),
  MONEYFUSION_API_URL: z.string().optional().default(""),
  DIRECT_ORANGE_NUMBER: z.string().optional().default("+237 699 00 11 22"),
  DIRECT_MTN_NUMBER: z.string().optional().default("+237 677 33 44 55"),
  RESEND_API_KEY: z.string().optional().default(""),
  EMAIL_FROM: z.string().optional().default("Masterclass <billetterie@masterclass.com>"),
});

export const ENV = envSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  QR_HMAC_SECRET: process.env.QR_HMAC_SECRET,
  ACTIVE_PAYMENT_PROVIDER: process.env.ACTIVE_PAYMENT_PROVIDER,
  DEFAULT_CURRENCY: process.env.DEFAULT_CURRENCY,
  RESERVATION_HOLD_MINUTES: process.env.RESERVATION_HOLD_MINUTES,
  FAPSHI_API_USER: process.env.FAPSHI_API_USER,
  FAPSHI_API_KEY: process.env.FAPSHI_API_KEY,
  FAPSHI_ENV: process.env.FAPSHI_ENV,
  MONEYFUSION_API_URL: process.env.MONEYFUSION_API_URL,
  DIRECT_ORANGE_NUMBER: process.env.DIRECT_ORANGE_NUMBER,
  DIRECT_MTN_NUMBER: process.env.DIRECT_MTN_NUMBER,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  EMAIL_FROM: process.env.EMAIL_FROM,
});
