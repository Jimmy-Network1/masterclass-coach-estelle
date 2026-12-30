import { NextRequest, NextResponse } from "next/server";
import { createMasterclassSchema } from "@/domain/validators/masterclass.schema";
import { prisma } from "@/infrastructure/db/prismaClient";
import { AdminAuthService } from "@/services/adminAuth.service";
import { MasterclassService } from "@/services/masterclass.service";

export async function GET() {
  try {
    await AdminAuthService.requireAdmin();
    const list = await prisma.masterclass.findMany({
      include: {
        ticketTiers: { orderBy: { sortOrder: "asc" } },
        medias: { orderBy: { sortOrder: "asc" } },
        testimonials: { orderBy: { sortOrder: "asc" } },
        _count: { select: { registrations: true, waitlistEntries: true } },
      },
      orderBy: { startDate: "desc" },
    });
    return NextResponse.json({ masterclasses: list });
  } catch {
    return NextResponse.json({ error: "Erreur lecture masterclasses" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await AdminAuthService.requireAdmin();
    const body = await req.json();
    const parsed = createMasterclassSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Formulaire invalide",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const created = await MasterclassService.createMasterclass(parsed.data);
    return NextResponse.json({ masterclass: created }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/masterclasses]", err);
    return NextResponse.json(
      { error: "Impossible de créer la masterclass" },
      { status: 500 }
    );
  }
}
