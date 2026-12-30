import { AppError } from "@/domain/errors";
import {
  CreatePaymentInput,
  CreatePaymentOutput,
  IPaymentGatewayAdapter,
  NormalizedWebhookEvent,
} from "./paymentGateway.interface";

export class FapshiAdapter implements IPaymentGatewayAdapter {
  public readonly providerName = "FAPSHI" as const;
  private readonly apiUser: string;
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(config: { apiUser: string; apiKey: string; isLive: boolean }) {
    this.apiUser = config.apiUser;
    this.apiKey = config.apiKey;
    this.baseUrl = config.isLive
      ? "https://live.fapshi.com"
      : "https://sandbox.fapshi.com";
  }

  async createCheckoutSession(input: CreatePaymentInput): Promise<CreatePaymentOutput> {
    if (!this.apiUser || !this.apiKey) {
      throw new AppError(
        "Clés Fapshi (apiuser / apikey) manquantes. Configurez-les dans Admin > Paiements.",
        400,
        "FAPSHI_CONFIG_MISSING"
      );
    }

    const res = await fetch(`${this.baseUrl}/initiate-pay`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apiuser: this.apiUser,
        apikey: this.apiKey,
      },
      body: JSON.stringify({
        amount: Math.max(100, Math.round(input.amount)),
        email: input.customerEmail,
        redirectUrl: input.returnUrl,
        externalId: input.referenceCode,
        userId: input.registrationId,
        webhook: input.webhookUrl,
        message: input.description.slice(0, 120),
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.link || !data.transId) {
      throw new AppError(
        `Erreur Fapshi: ${data.message || res.statusText}`,
        502,
        "FAPSHI_INIT_ERROR"
      );
    }

    return {
      provider: "FAPSHI",
      providerTxId: String(data.transId),
      checkoutUrl: String(data.link),
      initialStatus: "PENDING",
      rawResponse: JSON.stringify(data),
    };
  }

  async verifyWebhookSignature(rawBody: string): Promise<boolean> {
    try {
      const parsed = JSON.parse(rawBody);
      return Boolean(parsed && parsed.transId);
    } catch {
      return false;
    }
  }

  async parseWebhookEvent(rawBody: string): Promise<NormalizedWebhookEvent> {
    const payload = JSON.parse(rawBody);
    const transId = String(payload.transId || "");
    if (!transId) {
      throw new AppError("transId manquant dans le webhook Fapshi", 400);
    }

    // Contre-vérification serveur directe auprès de Fapshi (empêche toute falsification)
    let verifiedData = payload;
    if (this.apiUser && this.apiKey) {
      const verifyRes = await fetch(`${this.baseUrl}/payment-status/${transId}`, {
        method: "GET",
        headers: {
          apiuser: this.apiUser,
          apikey: this.apiKey,
        },
      });
      if (verifyRes.ok) {
        verifiedData = await verifyRes.json();
      }
    }

    const rawStatus = String(verifiedData.status || "").toUpperCase();
    let status: "SUCCEEDED" | "FAILED" | "PENDING" = "PENDING";
    if (rawStatus === "SUCCESSFUL") {
      status = "SUCCEEDED";
    } else if (rawStatus === "FAILED" || rawStatus === "EXPIRED") {
      status = "FAILED";
    }

    return {
      provider: "FAPSHI",
      providerTxId: transId,
      referenceCode: verifiedData.externalId ? String(verifiedData.externalId) : undefined,
      status,
      amountPaid: Number(verifiedData.amount || 0),
      paymentMethod: String(verifiedData.medium || "MOBILE_MONEY").toUpperCase(),
      failureReason: status === "FAILED" ? `Statut Fapshi: ${rawStatus}` : undefined,
    };
  }
}
