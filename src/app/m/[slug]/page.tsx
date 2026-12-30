import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatDateFr, formatMoney } from "@/config/constants";
import { MasterclassLandingView } from "@/components/public/MasterclassLandingView";
import { MasterclassService } from "@/services/masterclass.service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const data = await MasterclassService.getPublicLandingData(slug);
    const mc = data.activeMasterclass;
    if (!mc) return { title: "Masterclass" };

    const minPrice =
      mc.ticketTiers.length > 0
        ? Math.min(...mc.ticketTiers.map((t) => t.priceAmount))
        : 0;
    const priceStr = formatMoney(minPrice, mc.currency);
    const dateStr = formatDateFr(mc.startDate);

    return {
      title: `${mc.title} | ${mc.city} — ${dateStr}`,
      description: `📍 ${mc.venueName} (${mc.city}) • 📅 ${dateStr} • 💳 Dès ${priceStr}. Paiement direct Orange Money & MTN MoMo.`,
      openGraph: {
        title: `${mc.title} — ${mc.city}`,
        description: `📍 ${mc.venueName} • 📅 ${dateStr} • Tarif dès ${priceStr}`,
        images: [mc.ogImageUrl || mc.coverImageUrl],
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: mc.title,
        description: `${dateStr} à ${mc.city} — Dès ${priceStr}`,
        images: [mc.ogImageUrl || mc.coverImageUrl],
      },
    };
  } catch {
    return { title: "Masterclass introuvable" };
  }
}

export default async function MasterclassSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  try {
    const { slug } = await params;
    const data = await MasterclassService.getPublicLandingData(slug);
    return <MasterclassLandingView data={data} />;
  } catch {
    notFound();
  }
}
