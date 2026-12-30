import { NextRequest, NextResponse } from "next/server";
import { AppError } from "@/domain/errors";
import { submitDirectMomoRefSchema } from "@/domain/validators/checkout.schema";
import { getOrCreatePaymentSettings } from "@/infrastructure/payments/paymentGateway.factory";
import { CheckoutService } from "@/services/checkout.service";

export async function GET(req: NextRequest) {
  try {
    const referenceCode = req.nextUrl.searchParams.get("ref") || "";
    const [settings, registration] = await Promise.all([
      getOrCreatePaymentSettings(),
      referenceCode
        ? CheckoutService.getRegistrationPublicView(referenceCode)
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      orangeMoneyNumber: settings.orangeMoneyNumber,
      orangeMoneyHolder: settings.orangeMoneyHolder,
      orangeUssdTemplate: settings.orangeUssdTemplate,
      mtnMomoNumber: settings.mtnMomoNumber,
      mtnMomoHolder: settings.mtnMomoHolder,
      mtnUssdTemplate: settings.mtnUssdTemplate,
      registration,
    });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = submitDirectMomoRefSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const result = await CheckoutService.submitDirectMomoReference(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
