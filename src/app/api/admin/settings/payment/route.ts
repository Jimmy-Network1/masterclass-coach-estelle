import { NextRequest, NextResponse } from "next/server";
import { updatePaymentSettingsSchema } from "@/domain/validators/masterclass.schema";
import { prisma } from "@/infrastructure/db/prismaClient";
import { getOrCreatePaymentSettings } from "@/infrastructure/payments/paymentGateway.factory";
import { AdminAuthService } from "@/services/adminAuth.service";

export async function GET() {
  try {
    await AdminAuthService.requireAdmin();
    const settings = await getOrCreatePaymentSettings();
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Erreur lecture paramètres" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await AdminAuthService.requireAdmin();
    const body = await req.json();
    const parsed = updatePaymentSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Paramètres invalides" },
        { status: 400 }
      );
    }

    const updated = await prisma.paymentSettings.upsert({
      where: { id: "default" },
      update: parsed.data,
      create: { id: "default", ...parsed.data },
    });

    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json(
      { error: "Erreur sauvegarde paramètres paiement" },
      { status: 500 }
    );
  }
}
