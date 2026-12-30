import { ENV } from "@/config/env";
import { PaymentProvider } from "@/domain/enums";
import { InvalidSignatureError, NotFoundError } from "@/domain/errors";
import { prisma } from "@/infrastructure/db/prismaClient";
import { sendTicketConfirmationEmail } from "@/infrastructure/notifications/email.provider";
import { PaymentGatewayFactory } from "@/infrastructure/payments/paymentGateway.factory";
import { TicketQrService } from "./ticketQr.service";

export class WebhookProcessorService {
  static async handleIncomingWebhook(
    providerRaw: string,
    rawBody: string,
    headers: Record<string, string>
  ) {
    const provider = providerRaw.toUpperCase() as PaymentProvider;
    const adapter = await PaymentGatewayFactory.getAdapter(provider);

    const isValidSig = await adapter.verifyWebhookSignature(rawBody, headers);
    if (!isValidSig) {
      throw new InvalidSignatureError("Signature webhook invalide ou absente.");
    }

    const event = await adapter.parseWebhookEvent(rawBody, headers);

    let paymentTx = await prisma.paymentTransaction.findUnique({
      where: { providerTxId: event.providerTxId },
      include: { registration: true },
    });

    if (!paymentTx && event.referenceCode) {
      const reg = await prisma.registration.findUnique({
        where: { referenceCode: event.referenceCode },
        include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
      });
      if (reg && reg.payments[0]) {
        paymentTx = await prisma.paymentTransaction.findUnique({
          where: { id: reg.payments[0].id },
          include: { registration: true },
        });
      }
    }

    if (!paymentTx) {
      throw new NotFoundError("Transaction introuvable pour ce webhook.");
    }

    // Idempotence : si déjà confirmé, on renvoie 200 immédiatement
    if (
      paymentTx.status === "SUCCEEDED" ||
      paymentTx.registration.status === "CONFIRMED"
    ) {
      return { alreadyProcessed: true, status: "SUCCEEDED" };
    }

    if (event.status === "SUCCEEDED") {
      await this.confirmRegistrationAtomically(paymentTx.registrationId, {
        paymentTxId: paymentTx.id,
        paymentMethod: event.paymentMethod,
        rawWebhookPayload: rawBody,
      });
      return { processed: true, status: "SUCCEEDED" };
    }

    if (event.status === "FAILED") {
      await prisma.$transaction([
        prisma.paymentTransaction.update({
          where: { id: paymentTx.id },
          data: {
            status: "FAILED",
            failureReason: event.failureReason || "Paiement refusé",
            rawWebhookPayload: rawBody,
            webhookSignatureValid: true,
          },
        }),
        prisma.registration.update({
          where: { id: paymentTx.registrationId },
          data: { status: "CANCELLED" },
        }),
      ]);
      return { processed: true, status: "FAILED" };
    }

    return { processed: false, status: "PENDING" };
  }

  static async confirmRegistrationAtomically(
    registrationId: string,
    meta: {
      paymentTxId?: string;
      paymentMethod?: string;
      rawWebhookPayload?: string;
    }
  ) {
    const confirmedData = await prisma.$transaction(async (tx) => {
      const reg = await tx.registration.findUnique({
        where: { id: registrationId },
        include: {
          masterclass: true,
          ticketPasses: true,
          payments: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      });

      if (!reg) {
        throw new NotFoundError("Inscription introuvable.");
      }

      if (reg.status === "CONFIRMED" && reg.ticketPasses.length > 0) {
        return { reg, passes: reg.ticketPasses, alreadyConfirmed: true };
      }

      const targetTxId = meta.paymentTxId || reg.payments[0]?.id;
      if (targetTxId) {
        await tx.paymentTransaction.update({
          where: { id: targetTxId },
          data: {
            status: "SUCCEEDED",
            paymentMethod: meta.paymentMethod || reg.payments[0]?.paymentMethod,
            rawWebhookPayload: meta.rawWebhookPayload || null,
            webhookSignatureValid: true,
            paidAt: new Date(),
          },
        });
      }

      const updatedReg = await tx.registration.update({
        where: { id: reg.id },
        data: {
          status: "CONFIRMED",
          confirmedAt: new Date(),
        },
        include: { masterclass: true },
      });

      await tx.ticketTier.update({
        where: { id: reg.ticketTierId },
        data: { soldCount: { increment: reg.quantity } },
      });

      const updatedMc = await tx.masterclass.update({
        where: { id: reg.masterclassId },
        data: { confirmedSeatsCount: { increment: reg.quantity } },
      });

      if (
        updatedMc.confirmedSeatsCount >= updatedMc.totalCapacity &&
        updatedMc.status === "PUBLISHED"
      ) {
        await tx.masterclass.update({
          where: { id: updatedMc.id },
          data: { status: "SOLD_OUT" },
        });
      }

      const createdPasses = [];
      for (let i = 1; i <= reg.quantity; i++) {
        const ticketNumber = TicketQrService.generateTicketNumber(i);
        const { qrPayloadSigned, qrTokenHash } =
          TicketQrService.buildSignedQrPayload(
            ticketNumber,
            reg.id,
            reg.masterclassId
          );

        const pass = await tx.ticketPass.create({
          data: {
            ticketNumber,
            registrationId: reg.id,
            masterclassId: reg.masterclassId,
            holderFullName:
              reg.quantity > 1
                ? `${reg.buyerFullName} (Place ${i}/${reg.quantity})`
                : reg.buyerFullName,
            holderPhone: reg.buyerPhone,
            qrPayloadSigned,
            qrTokenHash,
            status: "VALID",
          },
        });
        createdPasses.push(pass);
      }

      return { reg: updatedReg, passes: createdPasses, alreadyConfirmed: false };
    });

    if (!confirmedData.alreadyConfirmed) {
      const returnPageUrl = `${ENV.NEXT_PUBLIC_APP_URL}/checkout/return/${encodeURIComponent(
        confirmedData.reg.referenceCode
      )}`;
      sendTicketConfirmationEmail({
        toEmail: confirmedData.reg.buyerEmail,
        buyerFullName: confirmedData.reg.buyerFullName,
        masterclassTitle: confirmedData.reg.masterclass.title,
        startDate: confirmedData.reg.masterclass.startDate,
        venueName: confirmedData.reg.masterclass.venueName,
        city: confirmedData.reg.masterclass.city,
        totalAmount: confirmedData.reg.totalAmount,
        currency: confirmedData.reg.currency,
        referenceCode: confirmedData.reg.referenceCode,
        returnPageUrl,
      }).catch(() => null);
    }

    return confirmedData;
  }
}
