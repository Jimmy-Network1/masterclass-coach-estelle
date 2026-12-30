import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/db/prismaClient";
import { AdminAuthService } from "@/services/adminAuth.service";

export async function GET(req: NextRequest) {
  try {
    await AdminAuthService.requireAdmin();
    const masterclassId = req.nextUrl.searchParams.get("masterclassId") || undefined;

    const regs = await prisma.registration.findMany({
      where: masterclassId ? { masterclassId } : {},
      include: {
        masterclass: { select: { title: true } },
        ticketTier: { select: { name: true } },
        payments: { orderBy: { createdAt: "desc" }, take: 1 },
        ticketPasses: { select: { ticketNumber: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const header = [
      "Reference",
      "Participant",
      "Telephone",
      "WhatsApp",
      "Email",
      "Ville",
      "Masterclass",
      "Tarif",
      "Quantite",
      "Montant",
      "Devise",
      "Statut_Inscription",
      "Operateur_Paiement",
      "Ref_SMS_Client",
      "Source_Forum",
      "Codes_Billets",
      "Date_Creation",
    ].join(";");

    const rows = regs.map((r) => {
      const pay = r.payments[0];
      const tickets = r.ticketPasses
        .map((t) => `${t.ticketNumber}(${t.status})`)
        .join(" | ");
      return [
        r.referenceCode,
        `"${r.buyerFullName.replace(/"/g, '""')}"`,
        r.buyerPhone,
        r.buyerWhatsapp,
        r.buyerEmail,
        r.buyerCity || "",
        `"${r.masterclass.title.replace(/"/g, '""')}"`,
        `"${r.ticketTier.name}"`,
        r.quantity,
        r.totalAmount,
        r.currency,
        r.status,
        pay?.paymentMethod || "",
        pay?.customerSubmittedRef || "",
        r.utmSource || "direct",
        `"${tickets}"`,
        r.createdAt.toISOString(),
      ].join(";");
    });

    const csvContent = "\uFEFF" + [header, ...rows].join("\n");
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="inscrits-masterclass-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Erreur export CSV" }, { status: 500 });
  }
}
