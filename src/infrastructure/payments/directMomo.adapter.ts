import crypto from "crypto";
import {
  CreatePaymentInput,
  CreatePaymentOutput,
  IPaymentGatewayAdapter,
  NormalizedWebhookEvent,
} from "./paymentGateway.interface";

export class DirectMobileMoneyAdapter implements IPaymentGatewayAdapter {
  public readonly providerName = "DIRECT_MOMO" as const;

  async createCheckoutSession(input: CreatePaymentInput): Promise<CreatePaymentOutput> {
    const providerTxId = `dmomo_${crypto.randomUUID()}`;
    const op = input.preferredOperator || "ORANGE_MONEY";
    const checkoutUrl = `${input.appBaseUrl}/checkout/direct-momo/${encodeURIComponent(
      input.referenceCode
    )}?op=${op}`;

    return {
      provider: "DIRECT_MOMO",
      providerTxId,
      checkoutUrl,
      initialStatus: "AWAITING_VERIFICATION",
    };
  }

  async verifyWebhookSignature(): Promise<boolean> {
    return false;
  }

  async parseWebhookEvent(): Promise<NormalizedWebhookEvent> {
    return {
      provider: "DIRECT_MOMO",
      providerTxId: "",
      status: "PENDING",
    };
  }
}
