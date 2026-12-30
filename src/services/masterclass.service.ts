import { safeJsonParse } from "@/config/constants";
import { FaqItem, ProgramItem, SpeakerHighlight } from "@/domain/enums";
import { NotFoundError } from "@/domain/errors";
import {
  CompleteMasterclassInput,
  CreateMasterclassInput,
} from "@/services/types.dto";
import { prisma } from "@/infrastructure/db/prismaClient";
import { getOrCreatePaymentSettings } from "@/infrastructure/payments/paymentGateway.factory";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export class MasterclassService {
  static async getPublicLandingData(slug?: string) {
    const [speakerRaw, paymentSettings, pastRaw, globalTestimonials] =
      await Promise.all([
        prisma.speakerProfile.findFirst(),
        getOrCreatePaymentSettings(),
        prisma.masterclass.findMany({
          where: { status: "COMPLETED" },
          include: {
            medias: { orderBy: { sortOrder: "asc" } },
            testimonials: {
              where: { isPublished: true },
              orderBy: { sortOrder: "asc" },
            },
          },
          orderBy: { startDate: "desc" },
        }),
        prisma.testimonial.findMany({
          where: { isPublished: true },
          orderBy: { createdAt: "desc" },
          take: 8,
        }),
      ]);

    let activeRaw = null;
    if (slug) {
      activeRaw = await prisma.masterclass.findUnique({
        where: { slug },
        include: {
          ticketTiers: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
          medias: { orderBy: { sortOrder: "asc" } },
          testimonials: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
        },
      });
      if (!activeRaw) {
        throw new NotFoundError("Cette masterclass n'existe pas ou n'est plus disponible.");
      }
    } else {
      activeRaw = await prisma.masterclass.findFirst({
        where: { status: { in: ["PUBLISHED", "SOLD_OUT"] } },
        include: {
          ticketTiers: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
          medias: { orderBy: { sortOrder: "asc" } },
          testimonials: { where: { isPublished: true }, orderBy: { sortOrder: "asc" } },
        },
        orderBy: [{ isFeatured: "desc" }, { startDate: "asc" }],
      });
    }

    const speaker = speakerRaw
      ? {
          ...speakerRaw,
          highlights: safeJsonParse<SpeakerHighlight[]>(speakerRaw.highlightsJson, []),
          socialLinks: safeJsonParse<Record<string, string>>(
            speakerRaw.socialLinksJson,
            {}
          ),
        }
      : null;

    const activeMasterclass = activeRaw
      ? {
          ...activeRaw,
          program: safeJsonParse<ProgramItem[]>(activeRaw.programJson, []),
          benefits: safeJsonParse<string[]>(activeRaw.benefitsJson, []),
          faq: safeJsonParse<FaqItem[]>(activeRaw.faqJson, []),
          remainingSeats: Math.max(
            0,
            activeRaw.totalCapacity - activeRaw.confirmedSeatsCount
          ),
          ticketTiers: activeRaw.ticketTiers.map((t) => ({
            ...t,
            perks: safeJsonParse<string[]>(t.perksJson, []),
            remainingTierSeats:
              t.quota !== null && t.quota !== undefined
                ? Math.max(0, t.quota - t.soldCount)
                : Math.max(0, activeRaw.totalCapacity - activeRaw.confirmedSeatsCount),
          })),
        }
      : null;

    return {
      speaker,
      activeMasterclass,
      pastMasterclasses: pastRaw,
      testimonials: globalTestimonials,
      paymentMode: paymentSettings.activeProvider,
      depositNumbers: {
        orangeMoneyNumber: paymentSettings.orangeMoneyNumber || "+237 6 88 40 15 01",
        orangeMoneyHolder: paymentSettings.orangeMoneyHolder || "Estelle Sidonie Epse NGOM",
        mtnMomoNumber: paymentSettings.mtnMomoNumber || "+237 6 82 87 78 73",
        mtnMomoHolder: paymentSettings.mtnMomoHolder || "Estelle Sidonie Epse NGOM",
      },
    };
  }

  static async createMasterclass(dto: CreateMasterclassInput) {
    const baseSlug = slugify(dto.title) || "masterclass";
    const existing = await prisma.masterclass.findUnique({ where: { slug: baseSlug } });
    const slug = existing
      ? `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`
      : baseSlug;

    return prisma.masterclass.create({
      data: {
        slug,
        title: dto.title,
        subtitle: dto.subtitle,
        category: dto.category,
        description: dto.description,
        status: dto.status,
        format: dto.format,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        venueName: dto.venueName,
        venueAddress: dto.venueAddress,
        city: dto.city,
        country: dto.country,
        googleMapsUrl: dto.googleMapsUrl || null,
        onlineMeetingUrl: dto.onlineMeetingUrl || null,
        meetingPlatform: dto.meetingPlatform || "Google Meet / Zoom",
        whatsappGroupUrl: dto.whatsappGroupUrl || null,
        showWhatsappPublicly: dto.showWhatsappPublicly ?? true,
        coverImageUrl: dto.coverImageUrl,
        ogImageUrl: dto.coverImageUrl,
        currency: dto.currency,
        totalCapacity: dto.totalCapacity,
        isFeatured: dto.isFeatured,
        programJson: JSON.stringify(dto.program || []),
        benefitsJson: JSON.stringify(dto.benefits || []),
        faqJson: JSON.stringify(dto.faq || []),
        ticketTiers: {
          create: dto.ticketTiers.map((tier, idx) => ({
            name: tier.name,
            description: tier.description || "",
            priceAmount: tier.priceAmount,
            originalPriceAmount: tier.originalPriceAmount ?? null,
            quota: tier.quota ?? null,
            perksJson: JSON.stringify(tier.perks || []),
            sortOrder: tier.sortOrder ?? idx,
          })),
        },
      },
      include: { ticketTiers: true },
    });
  }

  static async transitionToCompleted(id: string, dto: CompleteMasterclassInput) {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.masterclass.update({
        where: { id },
        data: {
          status: "COMPLETED",
          isFeatured: false,
          recapSummary: dto.recapSummary,
          attendeesCountActual: dto.attendeesCountActual,
          satisfactionRate: dto.satisfactionRate,
        },
      });

      const speaker = await tx.speakerProfile.findFirst();
      if (speaker) {
        await tx.speakerProfile.update({
          where: { id: speaker.id },
          data: {
            totalEditionsCount: { increment: 1 },
            totalStudentsTrained: { increment: dto.attendeesCountActual },
          },
        });
      }

      return updated;
    });
  }
}
