import type { Metadata } from "next";
import { formatDateFr, formatMoney } from "@/config/constants";
import { MasterclassLandingView } from "@/components/public/MasterclassLandingView";
import { MasterclassService } from "@/services/masterclass.service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const data = await MasterclassService.getPublicLandingData();
  const mc = data.activeMasterclass;
  if (!mc) {
    return {
      title: `${data.speaker?.fullName || "Masterclass"} — Événements & Formations`,
    };
  }

  const minPrice =
    mc.ticketTiers.length > 0
      ? Math.min(...mc.ticketTiers.map((t) => t.priceAmount))
      : 0;
  const priceStr = formatMoney(minPrice, mc.currency);
  const dateStr = formatDateFr(mc.startDate);

  return {
    title: `${mc.title} | ${mc.city} — ${dateStr}`,
    description: `📍 ${mc.venueName} (${mc.city}) • 📅 ${dateStr} • 💳 Dès ${priceStr}. Réservez votre place directement par Orange Money ou MTN Mobile Money.`,
    openGraph: {
      title: `${mc.title} (${mc.city})`,
      description: `📍 ${mc.venueName} • 📅 ${dateStr} • Tarif dès ${priceStr}. Places limitées !`,
      images: [mc.ogImageUrl || mc.coverImageUrl],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: mc.title,
      description: `${dateStr} à ${mc.venueName} (${mc.city}) — Dès ${priceStr}`,
      images: [mc.ogImageUrl || mc.coverImageUrl],
    },
  };
}

export default async function HomePage() {
  const data = await MasterclassService.getPublicLandingData();
  return <MasterclassLandingView data={data} />;
}
