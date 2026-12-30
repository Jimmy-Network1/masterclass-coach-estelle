import { CurrencyCode, PaymentProvider } from "@/domain/enums";

export interface CreatePaymentInput {
  registrationId: string;
  referenceCode: string;
  amount: number;
  currency: CurrencyCode;
  description: string;
  customerFullName: string;
  customerEmail: string;
  customerPhone: string;
  preferredOperator?: "ORANGE_MONEY" | "MTN_MOMO";
  returnUrl: string;
  webhookUrl: string;
  appBaseUrl: string;
}

export interface CreatePaymentOutput {
  provider: PaymentProvider;
  providerTxId: string;
  checkoutUrl: string;
  initialStatus?: "PENDING" | "AWAITING_VERIFICATION";
  rawResponse?: string;
}

export interface NormalizedWebhookEvent {
  provider: PaymentProvider;
  providerTxId: string;
  referenceCode?: string;
  status: "SUCCEEDED" | "FAILED" | "PENDING";
  amountPaid?: number;
  paymentMethod?: string;
  failureReason?: string;
}

export interface IPaymentGatewayAdapter {
  readonly providerName: PaymentProvider;
  createCheckoutSession(input: CreatePaymentInput): Promise<CreatePaymentOutput>;
  verifyWebhookSignature(
    rawBody: string,
    headers: Record<string, string>
  ): Promise<boolean>;
  parseWebhookEvent(
    rawBody: string,
    headers: Record<string, string>
  ): Promise<NormalizedWebhookEvent>;
}
