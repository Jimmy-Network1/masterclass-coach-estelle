import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DigitalPassCard } from "@/components/ticket/DigitalPassCard";
import { prisma } from "@/infrastructure/db/prismaClient";
import { TicketQrService } from "@/services/ticketQr.service";

export const dynamic = "force-dynamic";

export default async function SingleTicketPage({
  params,
}: {
  params: Promise<{ ticketNumber: string }>;
}) {
  const { ticketNumber } = await params;

  const pass = await prisma.ticketPass.findUnique({
    where: { ticketNumber: decodeURIComponent(ticketNumber) },
    include: {
      masterclass: true,
      registration: { include: { ticketTier: true } },
    },
  });

  if (!pass) {
    notFound();
  }

  const qrDataUrl = await TicketQrService.generateQrDataUrl(pass.qrPayloadSigned);

  return (
    <div className="min-h-screen bg-stone-100 py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="no-print">
          <Link
            href={`/m/${pass.masterclass.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Voir la page de l&apos;événement
          </Link>
        </div>

        <DigitalPassCard
          ticketNumber={pass.ticketNumber}
          referenceCode={pass.registration.referenceCode}
          holderFullName={pass.holderFullName}
          holderPhone={pass.holderPhone}
          tierName={pass.registration.ticketTier.name}
          status={pass.status}
          qrDataUrl={qrDataUrl}
          masterclass={pass.masterclass}
        />
      </div>
    </div>
  );
}
