import { z } from "zod";

const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]{3,80}$/;

export const initiateCheckoutSchema = z.object({
  masterclassId: z.string().min(1, "Masterclass requise"),
  ticketTierId: z.string().min(1, "Veuillez sélectionner un tarif"),
  quantity: z.coerce.number().int().min(1).max(5).default(1),
  buyerFullName: z
    .string()
    .trim()
    .regex(
      nameRegex,
      "Le nom complet doit contenir uniquement des lettres (sans chiffres ni symboles)."
    )
    .refine(
      (val) => val.split(/\s+/).filter(Boolean).length >= 2,
      "Veuillez indiquer votre Prénom ET votre Nom complet."
    ),
  buyerEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Veuillez saisir une adresse email valide (ex: nom@gmail.com)."),
  buyerPhone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/[^\d]/g, "");
      if (digits.startsWith("237")) {
        const local = digits.slice(3);
        return /^6\d{8}$/.test(local);
      }
      return digits.length >= 8 && digits.length <= 15;
    }, "Numéro invalide. Au Cameroun (+237), entrez 9 chiffres commençant par 6."),
  buyerWhatsapp: z.string().trim().min(8).optional(),
  buyerCity: z.string().trim().min(2, "Veuillez sélectionner votre ville."),
  preferredOperator: z
    .enum(["ORANGE_MONEY", "MTN_MOMO"])
    .optional()
    .default("ORANGE_MONEY"),
  utmSource: z.string().trim().max(80).optional(),
  utmMedium: z.string().trim().max(80).optional(),
  utmCampaign: z.string().trim().max(80).optional(),
});

export type InitiateCheckoutInput = z.infer<typeof initiateCheckoutSchema>;

export const submitDirectMomoRefSchema = z.object({
  referenceCode: z.string().trim().min(3).max(40),
  operatorChosen: z.enum(["ORANGE_MONEY", "MTN_MOMO"]),
  customerSubmittedRef: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9._-]{6,40}$/,
      "Référence SMS invalide (6 à 40 caractères alphanumériques, ex: MP261230.1045.A12345)."
    ),
});

export const waitlistSchema = z.object({
  masterclassId: z.string().min(1),
  fullName: z
    .string()
    .trim()
    .regex(nameRegex, "Nom complet invalide (lettres uniquement)"),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/[^\d]/g, "").length >= 8, "Numéro de téléphone invalide"),
  whatsapp: z.string().trim().optional(),
  email: z.string().trim().email("Email invalide").optional().or(z.literal("")),
  utmSource: z.string().trim().optional(),
});

export const trackClickSchema = z.object({
  masterclassId: z.string().min(1),
  utmSource: z.string().trim().max(80).optional(),
  utmMedium: z.string().trim().max(80).optional(),
  utmCampaign: z.string().trim().max(80).optional(),
  refererUrl: z.string().trim().max(250).optional(),
});
