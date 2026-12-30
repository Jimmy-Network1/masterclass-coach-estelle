import { NextRequest, NextResponse } from "next/server";
import { AppError } from "@/domain/errors";
import { WebhookProcessorService } from "@/services/webhookProcessor.service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  try {
    const { provider } = await context.params;
    const rawBody = await req.text();
    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });

    const result = await WebhookProcessorService.handleIncomingWebhook(
      provider,
      rawBody,
      headers
    );
    return NextResponse.json({ received: true, ...result });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json(
        { error: err.message, code: err.code },
        { status: err.statusCode }
      );
    }
    console.error("[POST /api/webhooks/payment]", err);
    return NextResponse.json({ error: "Erreur webhook" }, { status: 500 });
  }
}
