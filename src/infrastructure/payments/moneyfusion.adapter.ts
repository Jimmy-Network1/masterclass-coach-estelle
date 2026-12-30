import { AppError } from "@/domain/errors";
import {
  CreatePaymentInput,
  CreatePaymentOutput,
  IPaymentGatewayAdapter,
  NormalizedWebhookEvent,
} from "./paymentGateway.interface";

export class MoneyFusionAdapter implements IPaymentGatewayAdapter {
  public readonly providerName = "MONEYFUSION" as const;
  private readonly apiUrl: string;

  constructor(config: { apiUrl: string }) {
    this.apiUrl = config.apiUrl;
  }

  async createCheckoutSession(input: CreatePaymentInput): Promise<CreatePaymentOutput> {
    if (!this.apiUrl) {
      throw new AppError(
        "URL API MoneyFusion manquante. Configurez-la dans Admin > Paiements.",
        400,
        "MONEYFUSION_CONFIG_MISSING"
      );
    }

    const payload = {
      totalPrice: Math.round(input.amount),
      article: [{ [input.description.slice(0, 80)]: Math.round(input.amount) }],
      nomclient: input.customerFullName,
      numeroSend: input.customerPhone,
      personal_Info: [
        {
          registrationId: input.registrationId,
          referenceCode: input.referenceCode,
        },
      ],
      return_url: input.returnUrl,
      webhook_url: input.webhookUrl,
    };

    const res = await fetch(this.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url || !data.token) {
      throw new AppError(
        `Erreur MoneyFusion: ${data.message || res.statusText}`,
        502,
        "MONEYFUSION_INIT_ERROR"
      );
    }

    return {
      provider: "MONEYFUSION",
      providerTxId: String(data.token),
      checkoutUrl: String(data.url),
      initialStatus: "PENDING",
      rawResponse: JSON.stringify(data),
    };
  }

  async verifyWebhookSignature(rawBody: string): Promise<boolean> {
    try {
      const parsed = JSON.parse(rawBody);
      return Boolean(parsed && (parsed.tokenPay || parsed.token));
    } catch {
      return false;
    }
  }

  async parseWebhookEvent(rawBody: string): Promise<NormalizedWebhookEvent> {
    const payload = JSON.parse(rawBody);
    const tokenPay = String(payload.tokenPay || payload.token || "");
    if (!tokenPay) {
      throw new AppError("tokenPay manquant dans le webhook MoneyFusion", 400);
    }

    // Contre-vérification serveur directe auprès de MoneyFusion
    let verifiedStatus = String(payload.event || payload.statut || "");
    let referenceCode: string | undefined = payload?.personal_Info?.[0]?.referenceCode;
    let amountPaid = Number(payload.Montant || payload.totalPrice || 0);
    let paymentMethod = String(payload.moyen || "MOBILE_MONEY").toUpperCase();

    const checkRes = await fetch(
      `https://www.pay.moneyfusion.net/paiementNotif/${encodeURIComponent(tokenPay)}`
    ).catch(() => null);

    if (checkRes && checkRes.ok) {
      const checkJson = await checkRes.json().catch(() => null);
      if (checkJson?.data) {
        verifiedStatus = String(checkJson.data.statut || verifiedStatus);
        referenceCode =
          checkJson.data?.personal_Info?.[0]?.referenceCode || referenceCode;
        amountPaid = Number(checkJson.data.Montant || amountPaid);
        paymentMethod = String(checkJson.data.moyen || paymentMethod).toUpperCase();
      }
    }

    const norm = verifiedStatus.toLowerCase();
    let status: "SUCCEEDED" | "FAILED" | "PENDING" = "PENDING";
    if (norm === "paid" || norm === "payin.session.completed") {
      status = "SUCCEEDED";
    } else if (norm === "failure" || norm === "cancelled" || norm === "payin.session.cancelled") {
      status = "FAILED";
    }

    return {
      provider: "MONEYFUSION",
      providerTxId: tokenPay,
      referenceCode,
      status,
      amountPaid,
      paymentMethod,
    };
  }
}
