import { z } from "zod";

export const ticketTierInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Nom du palier requis"),
  description: z.string().trim().default(""),
  priceAmount: z.coerce.number().int().min(0),
  originalPriceAmount: z.coerce.number().int().min(0).optional().nullable(),
  quota: z.coerce.number().int().min(1).optional().nullable(),
  perks: z.array(z.string()).default([]),
  sortOrder: z.coerce.number().int().default(0),
});

export const createMasterclassSchema = z.object({
  title: z.string().trim().min(4, "Titre requis"),
  subtitle: z.string().trim().min(4, "Sous-titre requis"),
  category: z.string().trim().default("Masterclass"),
  description: z.string().trim().min(10, "Description requise"),
  status: z
    .enum(["DRAFT", "PUBLISHED", "SOLD_OUT", "COMPLETED", "ARCHIVED"])
    .default("PUBLISHED"),
  format: z.enum(["IN_PERSON", "ONLINE", "HYBRID"]).default("IN_PERSON"),
  startDate: z.string().min(1, "Date de début requise"),
  endDate: z.string().optional().nullable(),
  venueName: z.string().trim().min(2, "Nom du lieu requis"),
  venueAddress: z.string().trim().min(2, "Adresse requise"),
  city: z.string().trim().min(2, "Ville requise"),
  country: z.string().trim().default("Cameroun"),
  googleMapsUrl: z.string().trim().optional().nullable(),
  onlineMeetingUrl: z.string().trim().optional().nullable(),
  meetingPlatform: z.string().trim().optional().default("Google Meet / Zoom"),
  whatsappGroupUrl: z.string().trim().optional().nullable(),
  showWhatsappPublicly: z.boolean().optional().default(true),
  coverImageUrl: z.string().trim().min(4, "Image de couverture requise"),
  currency: z.enum(["XAF", "XOF", "EUR", "USD"]).default("XAF"),
  totalCapacity: z.coerce.number().int().min(1).default(40),
  isFeatured: z.boolean().default(true),
  program: z
    .array(
      z.object({
        timeSlot: z.string(),
        moduleTitle: z.string(),
        details: z.string(),
      })
    )
    .default([]),
  benefits: z.array(z.string()).default([]),
  faq: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    )
    .default([]),
  ticketTiers: z.array(ticketTierInputSchema).min(1, "Au moins un tarif est requis"),
});

export type CreateMasterclassInput = z.infer<typeof createMasterclassSchema>;

export const updateMasterclassSchema = createMasterclassSchema.partial();

export const completeMasterclassSchema = z.object({
  recapSummary: z.string().trim().min(10, "Résumé du bilan requis"),
  attendeesCountActual: z.coerce.number().int().min(1),
  satisfactionRate: z.coerce.number().int().min(1).max(100).default(98),
});

export const addMediaSchema = z.object({
  url: z.string().trim().min(2, "Image requise"),
  caption: z.string().trim().optional(),
  type: z.enum(["IMAGE", "VIDEO"]).default("IMAGE"),
});

export const addTestimonialSchema = z.object({
  masterclassId: z.string().optional().nullable(),
  authorName: z.string().trim().min(2),
  authorRole: z.string().trim().min(2),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  content: z.string().trim().min(10),
});

export const updateSpeakerSchema = z.object({
  fullName: z.string().trim().min(2),
  title: z.string().trim().min(2),
  headline: z.string().trim().min(5),
  shortBio: z.string().trim().min(10),
  fullBio: z.string().trim().min(20),
  logoUrl: z.string().trim().optional().nullable(),
  avatarUrl: z.string().trim().min(4),
  coverImageUrl: z.string().trim().optional().nullable(),
  yearsExperience: z.coerce.number().int().min(0),
  totalStudentsTrained: z.coerce.number().int().min(0),
  totalEditionsCount: z.coerce.number().int().min(0),
  whatsappNumber: z.string().trim().min(6),
  emailContact: z.string().trim().email(),
  highlights: z
    .array(
      z.object({
        icon: z.string(),
        label: z.string(),
        value: z.string(),
      })
    )
    .optional(),
});

export const updatePaymentSettingsSchema = z.object({
  activeProvider: z.enum(["SANDBOX_MOCK", "FAPSHI", "MONEYFUSION", "DIRECT_MOMO"]),
  defaultCurrency: z.enum(["XAF", "XOF", "EUR", "USD"]),
  fapshiApiUser: z.string().trim().optional().default(""),
  fapshiApiKey: z.string().trim().optional().default(""),
  fapshiIsLive: z.boolean().optional().default(false),
  moneyFusionApiUrl: z.string().trim().optional().default(""),
  orangeMoneyNumber: z.string().trim().optional().default(""),
  orangeMoneyHolder: z.string().trim().optional().default(""),
  orangeUssdTemplate: z.string().trim().optional().default(""),
  mtnMomoNumber: z.string().trim().optional().default(""),
  mtnMomoHolder: z.string().trim().optional().default(""),
  mtnUssdTemplate: z.string().trim().optional().default(""),
});
