import QRCode from "qrcode";
import { ENV } from "@/config/env";
import {
  computeHmacSha256,
  timingSafeEqualHex,
} from "@/infrastructure/security/hmac.helper";

export class TicketQrService {
  static generateTicketNumber(index = 1): string {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let rand = "";
    for (let i = 0; i < 6; i++) {
      rand += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return `TKT-${new Date().getFullYear()}-${rand}${index}`;
  }

  static buildSignedQrPayload(
    ticketNumber: string,
    registrationId: string,
    masterclassId: string
  ): { qrPayloadSigned: string; qrTokenHash: string } {
    const sig = computeHmacSha256(
      `${ticketNumber}:${registrationId}:${masterclassId}`,
      ENV.QR_HMAC_SECRET
    ).slice(0, 24);

    const qrPayloadSigned = `MC1.${ticketNumber}.${masterclassId}.${sig}`;
    const qrTokenHash = computeHmacSha256(qrPayloadSigned, ENV.QR_HMAC_SECRET);
    return { qrPayloadSigned, qrTokenHash };
  }

  static verifySignedQrString(
    qrString: string,
    registrationId: string
  ): { valid: boolean; ticketNumber?: string; masterclassId?: string } {
    const parts = qrString.trim().split(".");
    if (parts.length !== 4 || parts[0] !== "MC1") {
      return { valid: false };
    }
    const [, ticketNumber, masterclassId, receivedSig] = parts;
    const expectedSig = computeHmacSha256(
      `${ticketNumber}:${registrationId}:${masterclassId}`,
      ENV.QR_HMAC_SECRET
    ).slice(0, 24);

    const valid = timingSafeEqualHex(expectedSig, receivedSig);
    return { valid, ticketNumber, masterclassId };
  }

  static async generateQrDataUrl(qrPayloadSigned: string): Promise<string> {
    return QRCode.toDataURL(qrPayloadSigned, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 320,
      color: {
        dark: "#4c1d95",
        light: "#FFFFFF",
      },
    });
  }
}
