import { NextRequest, NextResponse } from "next/server";
import { safeJsonParse } from "@/config/constants";
import {
  addMediaSchema,
  addTestimonialSchema,
  updateMasterclassSchema,
} from "@/domain/validators/masterclass.schema";
import { prisma } from "@/infrastructure/db/prismaClient";
import { AdminAuthService } from "@/services/adminAuth.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await AdminAuthService.requireAdmin();
    const { id } = await context.params;
    const mc = await prisma.masterclass.findUnique({
      where: { id },
      include: {
        ticketTiers: { orderBy: { sortOrder: "asc" } },
        medias: { orderBy: { sortOrder: "asc" } },
        testimonials: { orderBy: { sortOrder: "asc" } },
      },
    });
    if (!mc) {
      return NextResponse.json({ error: "Introuvable" }, { status: 404 });
    }
    return NextResponse.json({
      masterclass: {
        ...mc,
        program: safeJsonParse(mc.programJson, []),
        benefits: safeJsonParse(mc.benefitsJson, []),
        faq: safeJsonParse(mc.faqJson, []),
        ticketTiers: mc.ticketTiers.map((t) => ({
          ...t,
          perks: safeJsonParse(t.perksJson, []),
        })),
      },
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await AdminAuthService.requireAdmin();
    const { id } = await context.params;
    const body = await req.json();

    // Ajout rapide de photo d'archive
    if (body.action === "ADD_MEDIA") {
      const parsedMedia = addMediaSchema.safeParse(body.media);
      if (!parsedMedia.success) {
        return NextResponse.json(
          { error: parsedMedia.error.issues[0]?.message || "URL média invalide" },
          { status: 400 }
        );
      }
      const media = await prisma.masterclassMedia.create({
        data: {
          masterclassId: id,
          url: parsedMedia.data.url,
          caption: parsedMedia.data.caption || null,
          type: parsedMedia.data.type,
        },
      });
      return NextResponse.json({ media });
    }

    // Ajout rapide d'un témoignage
    if (body.action === "ADD_TESTIMONIAL") {
      const parsedTesti = addTestimonialSchema.safeParse(body.testimonial);
      if (!parsedTesti.success) {
        return NextResponse.json(
          { error: parsedTesti.error.issues[0]?.message || "Témoignage invalide" },
          { status: 400 }
        );
      }
      const testimonial = await prisma.testimonial.create({
        data: {
          masterclassId: id,
          authorName: parsedTesti.data.authorName,
          authorRole: parsedTesti.data.authorRole,
          rating: parsedTesti.data.rating,
          content: parsedTesti.data.content,
        },
      });
      return NextResponse.json({ testimonial });
    }

    const parsed = updateMasterclassSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.masterclass.update({
      where: { id },
      data: {
        ...(d.title !== undefined && { title: d.title }),
        ...(d.subtitle !== undefined && { subtitle: d.subtitle }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.status !== undefined && { status: d.status }),
        ...(d.format !== undefined && { format: d.format }),
        ...(d.startDate !== undefined && { startDate: new Date(d.startDate) }),
        ...(d.endDate !== undefined && {
          endDate: d.endDate ? new Date(d.endDate) : null,
        }),
        ...(d.venueName !== undefined && { venueName: d.venueName }),
        ...(d.venueAddress !== undefined && { venueAddress: d.venueAddress }),
        ...(d.city !== undefined && { city: d.city }),
        ...(d.country !== undefined && { country: d.country }),
        ...(d.googleMapsUrl !== undefined && { googleMapsUrl: d.googleMapsUrl }),
        ...(d.coverImageUrl !== undefined && {
          coverImageUrl: d.coverImageUrl,
          ogImageUrl: d.coverImageUrl,
        }),
        ...(d.currency !== undefined && { currency: d.currency }),
        ...(d.totalCapacity !== undefined && { totalCapacity: d.totalCapacity }),
        ...(d.isFeatured !== undefined && { isFeatured: d.isFeatured }),
        ...(d.program !== undefined && { programJson: JSON.stringify(d.program) }),
        ...(d.benefits !== undefined && { benefitsJson: JSON.stringify(d.benefits) }),
        ...(d.faq !== undefined && { faqJson: JSON.stringify(d.faq) }),
      },
    });

    return NextResponse.json({ masterclass: updated });
  } catch (err) {
    console.error("[PATCH /api/admin/masterclasses/[id]]", err);
    return NextResponse.json({ error: "Erreur mise à jour" }, { status: 500 });
  }
}
