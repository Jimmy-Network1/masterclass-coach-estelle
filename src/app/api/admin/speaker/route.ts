import { NextRequest, NextResponse } from "next/server";
import { safeJsonParse } from "@/config/constants";
import { updateSpeakerSchema } from "@/domain/validators/masterclass.schema";
import { prisma } from "@/infrastructure/db/prismaClient";
import { AdminAuthService } from "@/services/adminAuth.service";

export async function GET() {
  try {
    await AdminAuthService.requireAdmin();
    const speaker = await prisma.speakerProfile.findFirst();
    return NextResponse.json({
      speaker: speaker
        ? {
            ...speaker,
            highlights: safeJsonParse(speaker.highlightsJson, []),
            socialLinks: safeJsonParse(speaker.socialLinksJson, {}),
          }
        : null,
    });
  } catch {
    return NextResponse.json({ error: "Erreur lecture profil" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await AdminAuthService.requireAdmin();
    const body = await req.json();
    const parsed = updateSpeakerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Champs invalides" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.speakerProfile.upsert({
      where: { id: "speaker-main" },
      update: {
        fullName: d.fullName,
        title: d.title,
        headline: d.headline,
        shortBio: d.shortBio,
        fullBio: d.fullBio,
        logoUrl: d.logoUrl || null,
        avatarUrl: d.avatarUrl,
        coverImageUrl: d.coverImageUrl || null,
        yearsExperience: d.yearsExperience,
        totalStudentsTrained: d.totalStudentsTrained,
        totalEditionsCount: d.totalEditionsCount,
        whatsappNumber: d.whatsappNumber,
        emailContact: d.emailContact,
        ...(d.highlights && { highlightsJson: JSON.stringify(d.highlights) }),
      },
      create: {
        id: "speaker-main",
        fullName: d.fullName,
        title: d.title,
        headline: d.headline,
        shortBio: d.shortBio,
        fullBio: d.fullBio,
        logoUrl: d.logoUrl || null,
        avatarUrl: d.avatarUrl,
        coverImageUrl: d.coverImageUrl || null,
        yearsExperience: d.yearsExperience,
        totalStudentsTrained: d.totalStudentsTrained,
        totalEditionsCount: d.totalEditionsCount,
        whatsappNumber: d.whatsappNumber,
        emailContact: d.emailContact,
        highlightsJson: JSON.stringify(d.highlights || []),
      },
    });

    return NextResponse.json({ speaker: updated });
  } catch {
    return NextResponse.json({ error: "Erreur sauvegarde biographie" }, { status: 500 });
  }
}
