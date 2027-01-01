import { z } from "zod";

const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]{3,80}$/;

function isValidCameroonMobile(local9: string): boolean {
  if (!/^6[256789]\d{7}$/.test(local9)) return false;
  // Rejette les numéros factices à chiffres identiques (ex: 699999999, 677777777)
  if (/^(\d)\1{8}$/.test(local9) || /^6(\d)\1{7}$/.test(local9)) return false;
  return true;
}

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
    .refine((val) => {
      const words = val.split(/\s+/).filter((w) => w.length >= 2);
      return words.length >= 2;
    }, "Veuillez indiquer votre Prénom ET votre Nom complet (au moins 2 lettres chacun)."),
  buyerEmail: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,
      "Veuillez saisir une adresse email valide (ex: nom@gmail.com)."
    ),
  buyerPhone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/[^\d]/g, "");
      if (digits.startsWith("237")) {
        return isValidCameroonMobile(digits.slice(3));
      }
      return (
        digits.length >= 8 &&
        digits.length <= 15 &&
        !/^(\d)\1{7,}$/.test(digits)
      );
    }, "Numéro Mobile Money invalide. Au Cameroun (+237), entrez un vrai numéro à 9 chiffres commençant par 65, 67, 68 ou 69."),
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
    .refine(
      (v) => v.replace(/[^\d]/g, "").length >= 8,
      "Numéro de téléphone invalide"
    ),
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
