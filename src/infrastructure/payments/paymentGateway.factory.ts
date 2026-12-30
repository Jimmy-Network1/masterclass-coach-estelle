import { ENV } from "@/config/env";
import { PaymentProvider } from "@/domain/enums";
import { prisma } from "@/infrastructure/db/prismaClient";
import { DirectMobileMoneyAdapter } from "./directMomo.adapter";
import { FapshiAdapter } from "./fapshi.adapter";
import { MoneyFusionAdapter } from "./moneyfusion.adapter";
import { IPaymentGatewayAdapter } from "./paymentGateway.interface";
import { SandboxMockAdapter } from "./sandboxMock.adapter";

export async function getOrCreatePaymentSettings() {
  return prisma.paymentSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      activeProvider: ENV.ACTIVE_PAYMENT_PROVIDER,
      defaultCurrency: ENV.DEFAULT_CURRENCY,
      fapshiApiUser: ENV.FAPSHI_API_USER,
      fapshiApiKey: ENV.FAPSHI_API_KEY,
      fapshiIsLive: ENV.FAPSHI_ENV === "live",
      moneyFusionApiUrl: ENV.MONEYFUSION_API_URL,
      orangeMoneyNumber: ENV.DIRECT_ORANGE_NUMBER,
      orangeMoneyHolder: "Organisatrice Masterclass",
      orangeUssdTemplate: "#150*1*1*699001122*{AMOUNT}#",
      mtnMomoNumber: ENV.DIRECT_MTN_NUMBER,
      mtnMomoHolder: "Organisatrice Masterclass",
      mtnUssdTemplate: "*126#",
    },
  });
}

export class PaymentGatewayFactory {
  static async getAdapter(
    explicitProvider?: PaymentProvider
  ): Promise<IPaymentGatewayAdapter> {
    const settings = await getOrCreatePaymentSettings();
    const provider =
      explicitProvider || (settings.activeProvider as PaymentProvider) || "SANDBOX_MOCK";

    switch (provider) {
      case "FAPSHI":
        return new FapshiAdapter({
          apiUser: settings.fapshiApiUser || ENV.FAPSHI_API_USER,
          apiKey: settings.fapshiApiKey || ENV.FAPSHI_API_KEY,
          isLive: settings.fapshiIsLive,
        });
      case "MONEYFUSION":
        return new MoneyFusionAdapter({
          apiUrl: settings.moneyFusionApiUrl || ENV.MONEYFUSION_API_URL,
        });
      case "DIRECT_MOMO":
        return new DirectMobileMoneyAdapter();
      case "SANDBOX_MOCK":
      default:
        return new SandboxMockAdapter();
    }
  }
}
