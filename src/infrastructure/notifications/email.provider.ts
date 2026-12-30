import { ENV } from "@/config/env";
import { formatDateFr, formatMoney } from "@/config/constants";

export interface TicketEmailPayload {
  toEmail: string;
  buyerFullName: string;
  masterclassTitle: string;
  startDate: Date;
  venueName: string;
  city: string;
  totalAmount: number;
  currency: string;
  referenceCode: string;
  returnPageUrl: string;
}

export async function sendTicketConfirmationEmail(
  payload: TicketEmailPayload
): Promise<boolean> {
  if (!ENV.RESEND_API_KEY) {
    console.info(
      `[NotificationService] Confirmation enregistrée pour ${payload.toEmail} — Lien billet : ${payload.returnPageUrl}`
    );
    return false;
  }

  try {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #111827;">Confirmation d'inscription — ${payload.masterclassTitle}</h2>
        <p>Bonjour <strong>${payload.buyerFullName}</strong>,</p>
        <p>Votre paiement de <strong>${formatMoney(payload.totalAmount, payload.currency)}</strong> a bien été confirmé !</p>
        <ul>
          <li><strong>Référence :</strong> ${payload.referenceCode}</li>
          <li><strong>Date :</strong> ${formatDateFr(payload.startDate)}</li>
          <li><strong>Lieu :</strong> ${payload.venueName} (${payload.city})</li>
        </ul>
        <p style="margin: 24px 0;">
          <a href="${payload.returnPageUrl}" style="background: #d97706; color: #ffffff; padding: 12px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">
            Télécharger mon Pass QR Code
          </a>
        </p>
        <p style="color: #6b7280; font-size: 13px;">Présentez ce QR Code sur votre téléphone à l'entrée le jour J.</p>
      </div>
    `;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ENV.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: ENV.EMAIL_FROM,
        to: [payload.toEmail],
        subject: `Votre Billet QR — ${payload.masterclassTitle}`,
        html,
      }),
    });

    return res.ok;
  } catch (err) {
    console.error("[NotificationService] Erreur envoi email:", err);
    return false;
  }
}
