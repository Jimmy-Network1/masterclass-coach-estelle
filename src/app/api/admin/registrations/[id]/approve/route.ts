import { NextRequest, NextResponse } from "next/server";
import { AdminAuthService } from "@/services/adminAuth.service";
import { WebhookProcessorService } from "@/services/webhookProcessor.service";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await AdminAuthService.requireAdmin();
    const { id } = await context.params;
    const result = await WebhookProcessorService.confirmRegistrationAtomically(id, {
      rawWebhookPayload: JSON.stringify({ approvedManuallyByAdmin: true }),
    });

    return NextResponse.json({
      confirmed: true,
      referenceCode: result.reg.referenceCode,
      passesCount: result.passes.length,
    });
  } catch (err) {
    console.error("[POST /api/admin/registrations/[id]/approve]", err);
    return NextResponse.json(
      { error: "Erreur lors de la validation du paiement" },
      { status: 500 }
    );
  }
}
