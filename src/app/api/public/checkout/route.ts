import { NextRequest, NextResponse } from "next/server";
import { AppError } from "@/domain/errors";
import { initiateCheckoutSchema } from "@/domain/validators/checkout.schema";
import { CheckoutService } from "@/services/checkout.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = initiateCheckoutSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Données invalides";
      return NextResponse.json(
        { error: firstIssue, issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const origin = req.nextUrl.origin;
    const result = await CheckoutService.initiateCheckout(parsed.data, origin);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode }
      );
    }
    console.error("[POST /api/public/checkout]", err);
    return NextResponse.json(
      { error: "Impossible d'initialiser le paiement. Veuillez réessayer." },
      { status: 500 }
    );
  }
}
