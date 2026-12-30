import crypto from "crypto";
import { ENV } from "@/config/env";
import {
  computeHmacSha256,
  timingSafeEqualHex,
} from "@/infrastructure/security/hmac.helper";
import {
  CreatePaymentInput,
  CreatePaymentOutput,
  IPaymentGatewayAdapter,
  NormalizedWebhookEvent,
} from "./paymentGateway.interface";

export class SandboxMockAdapter implements IPaymentGatewayAdapter {
  public readonly providerName = "SANDBOX_MOCK" as const;

  async createCheckoutSession(input: CreatePaymentInput): Promise<CreatePaymentOutput> {
    const providerTxId = `mock_${crypto.randomUUID()}`;
    const op = input.preferredOperator || "ORANGE_MONEY";
    const checkoutUrl = `${input.appBaseUrl}/checkout/simulate/${encodeURIComponent(
      providerTxId
    )}?ref=${encodeURIComponent(input.referenceCode)}&op=${op}`;

    return {
      provider: "SANDBOX_MOCK",
      providerTxId,
      checkoutUrl,
      initialStatus: "PENDING",
    };
  }

  async verifyWebhookSignature(
    rawBody: string,
    headers: Record<string, string>
  ): Promise<boolean> {
    const receivedSig = headers["x-mock-signature"] || "";
    if (!receivedSig) return false;
    const expectedSig = computeHmacSha256(rawBody, ENV.QR_HMAC_SECRET);
    return timingSafeEqualHex(expectedSig, receivedSig);
  }

  async parseWebhookEvent(rawBody: string): Promise<NormalizedWebhookEvent> {
    const payload = JSON.parse(rawBody);
    return {
      provider: "SANDBOX_MOCK",
      providerTxId: String(payload.providerTxId),
      referenceCode: payload.referenceCode ? String(payload.referenceCode) : undefined,
      status: payload.outcome === "SUCCEEDED" ? "SUCCEEDED" : "FAILED",
      amountPaid: Number(payload.amount || 0),
      paymentMethod: String(payload.operator || "ORANGE_MONEY"),
      failureReason:
        payload.outcome === "FAILED"
          ? "Paiement annulé ou solde Mobile Money insuffisant (Simulation)"
          : undefined,
    };
  }
}
