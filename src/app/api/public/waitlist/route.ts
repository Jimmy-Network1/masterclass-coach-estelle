import { NextRequest, NextResponse } from "next/server";
import { waitlistSchema } from "@/domain/validators/checkout.schema";
import { prisma } from "@/infrastructure/db/prismaClient";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = waitlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const entry = await prisma.waitlistEntry.create({
      data: {
        masterclassId: parsed.data.masterclassId,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        whatsapp: parsed.data.whatsapp || parsed.data.phone,
        email: parsed.data.email || null,
        utmSource: parsed.data.utmSource || "direct",
      },
    });

    return NextResponse.json(
      {
        id: entry.id,
        message:
          "Vous êtes inscrit(e) sur la liste prioritaire ! Nous vous contacterons dès qu'une place se libère ou pour la prochaine édition.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/public/waitlist]", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
