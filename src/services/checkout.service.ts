import { ENV } from "@/config/env";
import { CurrencyCode, PaymentProvider } from "@/domain/enums";
import { AppError, NotFoundError, SoldOutError } from "@/domain/errors";
import { InitiateCheckoutInput } from "@/domain/validators/checkout.schema";
import { prisma } from "@/infrastructure/db/prismaClient";
import {
  PaymentGatewayFactory,
  getOrCreatePaymentSettings,
} from "@/infrastructure/payments/paymentGateway.factory";
import { TicketQrService } from "./ticketQr.service";

export class CheckoutService {
  static generateReferenceCode(): string {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    for (let i = 0; i < 4; i++) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `MC-${y}${m}${d}-${suffix}`;
  }

  static async releaseExpiredHolds(masterclassId: string): Promise<number> {
    const result = await prisma.registration.updateMany({
      where: {
        masterclassId,
        status: "PENDING_PAYMENT",
        expiresAt: { lt: new Date() },
      },
      data: { status: "EXPIRED" },
    });
    return result.count;
  }

  static async initiateCheckout(
    dto: InitiateCheckoutInput,
    requestOrigin?: string
  ) {
    await this.releaseExpiredHolds(dto.masterclassId);
    const settings = await getOrCreatePaymentSettings();
    const activeProvider = (settings.activeProvider || "SANDBOX_MOCK") as PaymentProvider;
    const appBaseUrl = (requestOrigin || ENV.NEXT_PUBLIC_APP_URL).replace(/\/$/, "");

    const referenceCode = this.generateReferenceCode();
    const expiresAt = new Date(
      Date.now() + ENV.RESERVATION_HOLD_MINUTES * 60 * 1000
    );

    const { registration, paymentTx, masterclass, tier } =
      await prisma.$transaction(async (tx) => {
        const mc = await tx.masterclass.findUnique({
          where: { id: dto.masterclassId },
        });
        if (!mc) {
          throw new NotFoundError("Masterclass introuvable.");
        }
        if (mc.status !== "PUBLISHED") {
          throw new SoldOutError(
            "Les réservations sont fermées ou complètes pour cette session."
          );
        }

        const selectedTier = await tx.ticketTier.findFirst({
          where: {
            id: dto.ticketTierId,
            masterclassId: mc.id,
            isActive: true,
          },
        });
        if (!selectedTier) {
          throw new NotFoundError("Tarif sélectionné invalide.");
        }

        const activeHoldsAgg = await tx.registration.aggregate({
          where: {
            masterclassId: mc.id,
            status: "PENDING_PAYMENT",
            expiresAt: { gt: new Date() },
          },
          _sum: { quantity: true },
        });
        const pendingSeats = activeHoldsAgg._sum.quantity || 0;
        const availableGlobal =
          mc.totalCapacity - mc.confirmedSeatsCount - pendingSeats;

        if (dto.quantity > availableGlobal) {
          throw new SoldOutError(
            availableGlobal <= 0
              ? "Toutes les places sont actuellement réservées ou vendues."
              : `Il ne reste que ${availableGlobal} place(s) disponible(s).`
          );
        }

        if (
          selectedTier.quota !== null &&
          selectedTier.quota !== undefined &&
          selectedTier.soldCount + dto.quantity > selectedTier.quota
        ) {
          throw new SoldOutError(
            `Le quota pour le tarif "${selectedTier.name}" est atteint.`
          );
        }

        const unitPriceAmount = selectedTier.priceAmount;
        const totalAmount = unitPriceAmount * dto.quantity;

        const createdReg = await tx.registration.create({
          data: {
            referenceCode,
            masterclassId: mc.id,
            ticketTierId: selectedTier.id,
            buyerFullName: dto.buyerFullName,
            buyerEmail: dto.buyerEmail,
            buyerPhone: dto.buyerPhone,
            buyerWhatsapp: dto.buyerWhatsapp || dto.buyerPhone,
            buyerCity: dto.buyerCity || null,
            quantity: dto.quantity,
            unitPriceAmount,
            totalAmount,
            currency: mc.currency,
            utmSource: dto.utmSource || "direct",
            utmMedium: dto.utmMedium || null,
            utmCampaign: dto.utmCampaign || null,
            status: "PENDING_PAYMENT",
            expiresAt,
          },
        });

        const placeholderTxId = `init_${createdReg.id}`;
        const createdTx = await tx.paymentTransaction.create({
          data: {
            registrationId: createdReg.id,
            provider: activeProvider,
            providerTxId: placeholderTxId,
            amount: totalAmount,
            currency: mc.currency,
            paymentMethod: dto.preferredOperator || "ORANGE_MONEY",
            status: "INITIATED",
          },
        });

        return {
          registration: createdReg,
          paymentTx: createdTx,
          masterclass: mc,
          tier: selectedTier,
        };
      });

    const adapter = await PaymentGatewayFactory.getAdapter(activeProvider);
    const session = await adapter.createCheckoutSession({
      registrationId: registration.id,
      referenceCode: registration.referenceCode,
      amount: registration.totalAmount,
      currency: registration.currency as CurrencyCode,
      description: `${masterclass.title} — ${tier.name} (x${registration.quantity})`,
      customerFullName: registration.buyerFullName,
      customerEmail: registration.buyerEmail,
      customerPhone: registration.buyerPhone,
      preferredOperator: dto.preferredOperator,
      returnUrl: `${appBaseUrl}/checkout/return/${encodeURIComponent(
        registration.referenceCode
      )}`,
      webhookUrl: `${appBaseUrl}/api/webhooks/payment/${activeProvider.toLowerCase()}`,
      appBaseUrl,
    });

    await prisma.paymentTransaction.update({
      where: { id: paymentTx.id },
      data: {
        providerTxId: session.providerTxId,
        checkoutUrl: session.checkoutUrl,
        status: session.initialStatus || "PENDING",
      },
    });

    return {
      registrationId: registration.id,
      referenceCode: registration.referenceCode,
      checkoutUrl: session.checkoutUrl,
      provider: activeProvider,
      expiresAt: registration.expiresAt.toISOString(),
    };
  }

  static async submitDirectMomoReference(input: {
    referenceCode: string;
    operatorChosen: "ORANGE_MONEY" | "MTN_MOMO";
    customerSubmittedRef: string;
  }) {
    const reg = await prisma.registration.findUnique({
      where: { referenceCode: input.referenceCode },
      include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
    });

    if (!reg || reg.payments.length === 0) {
      throw new NotFoundError("Réservation introuvable.");
    }

    if (reg.status === "CONFIRMED") {
      return { alreadyConfirmed: true, referenceCode: reg.referenceCode };
    }

    const normalizedRef = input.customerSubmittedRef.trim().toUpperCase();
    const duplicateRef = await prisma.paymentTransaction.findFirst({
      where: {
        customerSubmittedRef: normalizedRef,
        registrationId: { not: reg.id },
      },
    });
    if (duplicateRef) {
      throw new AppError(
        "Cette référence de transaction SMS a déjà été utilisée pour une autre inscription.",
        409,
        "DUPLICATE_TX_REF"
      );
    }

    const latestTx = reg.payments[0];
    await prisma.paymentTransaction.update({
      where: { id: latestTx.id },
      data: {
        paymentMethod: input.operatorChosen,
        customerSubmittedRef: normalizedRef,
        status: "AWAITING_VERIFICATION",
      },
    });

    // Prolonge l'expiration de 24h pour laisser le temps de valider le transfert
    await prisma.registration.update({
      where: { id: reg.id },
      data: {
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    return {
      submitted: true,
      referenceCode: reg.referenceCode,
    };
  }

  static async getRegistrationPublicView(referenceCode: string) {
    const reg = await prisma.registration.findUnique({
      where: { referenceCode },
      include: {
        masterclass: true,
        ticketTier: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
        ticketPasses: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!reg) {
      throw new NotFoundError("Aucune réservation trouvée pour cette référence.");
    }

    const passesWithQr = await Promise.all(
      reg.ticketPasses.map(async (pass) => ({
        id: pass.id,
        ticketNumber: pass.ticketNumber,
        holderFullName: pass.holderFullName,
        holderPhone: pass.holderPhone,
        status: pass.status,
        checkedInAt: pass.checkedInAt,
        qrDataUrl: await TicketQrService.generateQrDataUrl(pass.qrPayloadSigned),
      }))
    );

    const latestPayment = reg.payments[0] || null;

    return {
      id: reg.id,
      referenceCode: reg.referenceCode,
      status: reg.status,
      buyerFullName: reg.buyerFullName,
      buyerEmail: reg.buyerEmail,
      buyerPhone: reg.buyerPhone,
      quantity: reg.quantity,
      totalAmount: reg.totalAmount,
      currency: reg.currency,
      confirmedAt: reg.confirmedAt,
      tierName: reg.ticketTier.name,
      masterclass: {
        id: reg.masterclass.id,
        slug: reg.masterclass.slug,
        title: reg.masterclass.title,
        format: reg.masterclass.format,
        startDate: reg.masterclass.startDate,
        endDate: reg.masterclass.endDate,
        venueName: reg.masterclass.venueName,
        venueAddress: reg.masterclass.venueAddress,
        city: reg.masterclass.city,
        country: reg.masterclass.country,
        googleMapsUrl: reg.masterclass.googleMapsUrl,
        meetingPlatform: reg.masterclass.meetingPlatform,
        onlineMeetingUrl: reg.masterclass.onlineMeetingUrl,
        whatsappGroupUrl: reg.masterclass.whatsappGroupUrl,
      },
      payment: latestPayment
        ? {
            provider: latestPayment.provider,
            status: latestPayment.status,
            paymentMethod: latestPayment.paymentMethod,
            customerSubmittedRef: latestPayment.customerSubmittedRef,
            checkoutUrl: latestPayment.checkoutUrl,
          }
        : null,
      tickets: passesWithQr,
    };
  }
}
