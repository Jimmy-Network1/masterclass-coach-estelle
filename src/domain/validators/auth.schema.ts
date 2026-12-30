import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Email invalide"),
  password: z.string().min(4, "Mot de passe requis"),
});

export const checkInVerifySchema = z.object({
  code: z.string().trim().min(3, "Code billet ou QR requis"),
  masterclassId: z.string().optional(),
});
