import { z } from "zod";

export const initiateCheckoutSchema = z.object({
  masterclassId: z.string().min(1, "Masterclass requise"),
  ticketTierId: z.string().min(1, "Veuillez sélectionner un tarif"),
  quantity: z.coerce.number().int().min(1).max(5).default(1),
  buyerFullName: z.string().trim().min(2, "Veuillez entrer votre nom complet"),
  buyerEmail: z.string().trim().email("Adresse email invalide"),
  buyerPhone: z.string().trim().min(8, "Numéro de téléphone invalide"),
  buyerWhatsapp: z.string().trim().min(8, "Numéro WhatsApp invalide").optional(),
  buyerCity: z.string().trim().optional(),
  preferredOperator: z.enum(["ORANGE_MONEY", "MTN_MOMO"]).optional().default("ORANGE_MONEY"),
  utmSource: z.string().trim().optional(),
  utmMedium: z.string().trim().optional(),
  utmCampaign: z.string().trim().optional(),
});

export type InitiateCheckoutInput = z.infer<typeof initiateCheckoutSchema>;

export const submitDirectMomoRefSchema = z.object({
  referenceCode: z.string().min(3),
  operatorChosen: z.enum(["ORANGE_MONEY", "MTN_MOMO"]),
  customerSubmittedRef: z
    .string()
    .trim()
    .min(4, "Veuillez saisir l'ID ou référence du SMS Mobile Money"),
});

export const waitlistSchema = z.object({
  masterclassId: z.string().min(1),
  fullName: z.string().trim().min(2, "Nom complet requis"),
  phone: z.string().trim().min(8, "Numéro de téléphone requis"),
  whatsapp: z.string().trim().optional(),
  email: z.string().trim().email("Email invalide").optional().or(z.literal("")),
  utmSource: z.string().trim().optional(),
});

export const trackClickSchema = z.object({
  masterclassId: z.string().min(1),
  utmSource: z.string().trim().optional(),
  utmMedium: z.string().trim().optional(),
  utmCampaign: z.string().trim().optional(),
  refererUrl: z.string().trim().optional(),
});
