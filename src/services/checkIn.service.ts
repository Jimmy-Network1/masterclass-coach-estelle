import { prisma } from "@/infrastructure/db/prismaClient";
import { TicketQrService } from "./ticketQr.service";

export interface CheckInOutcomeDto {
  allowed: boolean;
  reason:
    | "OK"
    | "ALREADY_USED"
    | "INVALID_SIGNATURE"
    | "NOT_FOUND"
    | "WRONG_EVENT"
    | "REVOKED";
  message: string;
  ticketNumber?: string;
  holderFullName?: string;
  holderPhone?: string;
  tierName?: string;
  masterclassTitle?: string;
  checkedInAt?: string | null;
}

export class CheckInService {
  static async verifyAndCheckIn(
    rawCode: string,
    expectedMasterclassId: string | undefined,
    adminId: string
  ): Promise<CheckInOutcomeDto> {
    const trimmed = rawCode.trim();
    const isSignedQr = trimmed.startsWith("MC1.");

    let lookupTicketNumber = trimmed.toUpperCase();
    if (isSignedQr) {
      const parts = trimmed.split(".");
      if (parts.length !== 4) {
        return {
          allowed: false,
          reason: "INVALID_SIGNATURE",
          message: "Format de QR Code falsifié ou illisible.",
        };
      }
      lookupTicketNumber = parts[1];
    }

    const pass = await prisma.ticketPass.findUnique({
      where: { ticketNumber: lookupTicketNumber },
      include: {
        masterclass: true,
        registration: { include: { ticketTier: true } },
      },
    });

    if (!pass) {
      return {
        allowed: false,
        reason: "NOT_FOUND",
        message: `Aucun billet trouvé pour le code "${lookupTicketNumber}".`,
      };
    }

    if (isSignedQr) {
      const verification = TicketQrService.verifySignedQrString(
        trimmed,
        pass.registrationId
      );
      if (!verification.valid) {
        return {
          allowed: false,
          reason: "INVALID_SIGNATURE",
          message: "Alerte sécurité : Signature cryptographique du QR Code invalide !",
          ticketNumber: pass.ticketNumber,
        };
      }
    }

    if (expectedMasterclassId && pass.masterclassId !== expectedMasterclassId) {
      return {
        allowed: false,
        reason: "WRONG_EVENT",
        message: `Ce billet appartient à une autre session (${pass.masterclass.title}).`,
        ticketNumber: pass.ticketNumber,
        holderFullName: pass.holderFullName,
      };
    }

    if (pass.status === "REVOKED") {
      return {
        allowed: false,
        reason: "REVOKED",
        message: "Ce billet a été annulé ou remboursé.",
        ticketNumber: pass.ticketNumber,
        holderFullName: pass.holderFullName,
      };
    }

    if (pass.status === "USED") {
      return {
        allowed: false,
        reason: "ALREADY_USED",
        message: "ATTENTION : Ce billet a DÉJÀ été scanné à l'entrée !",
        ticketNumber: pass.ticketNumber,
        holderFullName: pass.holderFullName,
        holderPhone: pass.holderPhone,
        tierName: pass.registration.ticketTier.name,
        masterclassTitle: pass.masterclass.title,
        checkedInAt: pass.checkedInAt ? pass.checkedInAt.toISOString() : null,
      };
    }

    const updated = await prisma.ticketPass.update({
      where: { id: pass.id },
      data: {
        status: "USED",
        checkedInAt: new Date(),
        checkedInByAdminId: adminId,
      },
    });

    return {
      allowed: true,
      reason: "OK",
      message: "Accès autorisé — Bienvenue !",
      ticketNumber: pass.ticketNumber,
      holderFullName: pass.holderFullName,
      holderPhone: pass.holderPhone,
      tierName: pass.registration.ticketTier.name,
      masterclassTitle: pass.masterclass.title,
      checkedInAt: updated.checkedInAt?.toISOString() || null,
    };
  }
}
