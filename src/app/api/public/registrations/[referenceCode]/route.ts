import { NextRequest, NextResponse } from "next/server";
import { AppError } from "@/domain/errors";
import { CheckoutService } from "@/services/checkout.service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ referenceCode: string }> }
) {
  try {
    const { referenceCode } = await context.params;
    const data = await CheckoutService.getRegistrationPublicView(referenceCode);
    return NextResponse.json(data);
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
