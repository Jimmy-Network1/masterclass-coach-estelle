import { NextRequest, NextResponse } from "next/server";
import { ENV } from "@/config/env";
import { computeHmacSha256 } from "@/infrastructure/security/hmac.helper";
import { WebhookProcessorService } from "@/services/webhookProcessor.service";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const payload = JSON.stringify({
      providerTxId: body.providerTxId,
      referenceCode: body.referenceCode,
      outcome: body.outcome === "FAILED" ? "FAILED" : "SUCCEEDED",
      operator: body.operator || "ORANGE_MONEY",
      amount: body.amount || 0,
    });

    const sig = computeHmacSha256(payload, ENV.QR_HMAC_SECRET);
    const result = await WebhookProcessorService.handleIncomingWebhook(
      "SANDBOX_MOCK",
      payload,
      { "x-mock-signature": sig }
    );

    return NextResponse.json(result);
  } catch (err) {
    console.error("[POST /api/public/checkout/simulate]", err);
    return NextResponse.json(
      { error: "Erreur simulation paiement" },
      { status: 500 }
    );
  }
}
