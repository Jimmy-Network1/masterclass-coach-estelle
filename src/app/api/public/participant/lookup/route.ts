import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/prismaClient";
import {
  checkRateLimit,
  getClientIp,
} from "@/infrastructure/security/rateLimit.helper";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req.headers);
    const rl = checkRateLimit(`participant_lookup:${ip}`, 10, 10 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Trop de recherches. Veuillez patienter quelques minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const identifier = String(body.identifier || "").trim();
    if (identifier.length < 4) {
      return NextResponse.json(
        { error: "Veuillez entrer votre numéro de téléphone, email ou référence." },
        { status: 400 }
      );
    }

    const digitsOnly = identifier.replace(/[^\d]/g, "");
    const last8Digits =
      digitsOnly.length >= 8 ? digitsOnly.slice(-8) : null;

    const registrations = await prisma.registration.findMany({
      where: {
        OR: [
          { referenceCode: identifier.toUpperCase() },
          { buyerEmail: identifier.toLowerCase() },
          ...(last8Digits
            ? [
                { buyerPhone: { contains: last8Digits } },
                { buyerWhatsapp: { contains: last8Digits } },
              ]
            : []),
        ],
      },
      include: {
        masterclass: true,
        ticketTier: true,
        ticketPasses: true,
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    if (registrations.length === 0) {
      return NextResponse.json(
        {
          error:
            "Aucune inscription trouvée avec cet identifiant. Vérifiez le numéro utilisé lors de la réservation.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      registrations: registrations.map((r) => ({
        referenceCode: r.referenceCode,
        buyerFullName: r.buyerFullName,
        status: r.status,
        totalAmount: r.totalAmount,
        currency: r.currency,
        tierName: r.ticketTier.name,
        masterclassTitle: r.masterclass.title,
        startDate: r.masterclass.startDate,
        format: r.masterclass.format,
        meetingPlatform: r.masterclass.meetingPlatform,
        onlineMeetingUrl:
          r.status === "CONFIRMED" ? r.masterclass.onlineMeetingUrl : null,
        whatsappGroupUrl:
          r.status === "CONFIRMED" || r.masterclass.showWhatsappPublicly
            ? r.masterclass.whatsappGroupUrl
            : null,
        ticketNumbers: r.ticketPasses.map((t) => t.ticketNumber),
        paymentStatus: r.payments[0]?.status || "PENDING",
      })),
    });
  } catch (err) {
    console.error("[POST /api/public/participant/lookup]", err);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
