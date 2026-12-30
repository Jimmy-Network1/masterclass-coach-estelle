import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageCircle,
  Video,
  XCircle,
} from "lucide-react";
import { formatMoney } from "@/config/constants";
import { DigitalPassCard } from "@/components/ticket/DigitalPassCard";
import { CheckoutService } from "@/services/checkout.service";

export const dynamic = "force-dynamic";

export default async function CheckoutReturnPage({
  params,
}: {
  params: Promise<{ referenceCode: string }>;
}) {
  const { referenceCode } = await params;
  let data;
  try {
    data = await CheckoutService.getRegistrationPublicView(referenceCode);
  } catch {
    notFound();
  }

  const whatsappGroupUrl = data.masterclass.whatsappGroupUrl;
  const isOnline =
    data.masterclass.format === "ONLINE" || data.masterclass.format === "HYBRID";

  return (
    <div className="min-h-screen bg-stone-100 py-8 sm:py-10 px-4">
      <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8">
        <div className="no-print flex items-center justify-between">
          <Link
            href={`/m/${data.masterclass.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-stone-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à la page de la Masterclass
          </Link>
          <Link
            href="/connexion"
            className="text-xs font-bold text-amber-700 hover:underline"
          >
            Mon espace participant
          </Link>
        </div>

        {/* BLOC GROUPE WHATSAPP OFFICIEL & ACCÈS GOOGLE MEET / ZOOM */}
        {(data.status === "CONFIRMED" ||
          (data.status === "PENDING_PAYMENT" &&
            data.payment?.customerSubmittedRef)) &&
          whatsappGroupUrl && (
            <div className="no-print rounded-3xl bg-gradient-to-r from-emerald-700 to-emerald-600 text-white p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                    <MessageCircle className="w-4 h-4" /> Étape Indispensable
                  </span>
                  <h2 className="text-lg sm:text-xl font-black">
                    Rejoignez le Groupe WhatsApp de la Masterclass !
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-50">
                    {isOnline
                      ? `Le lien du direct (${
                          data.masterclass.meetingPlatform ||
                          "Google Meet / Zoom"
                        }) et les supports PNL seront partagés dans ce groupe officiel.`
                      : "Toutes les informations pratiques et supports sont partagés dans ce groupe."}
                  </p>
                </div>

                <a
                  href={whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-emerald-800 hover:bg-emerald-50 font-black px-5 py-3.5 text-xs sm:text-sm shadow-lg transition"
                >
                  <MessageCircle className="w-5 h-5" />
                  Rejoindre le Groupe WhatsApp
                </a>
              </div>

              {data.status === "CONFIRMED" &&
                data.masterclass.onlineMeetingUrl && (
                  <div className="pt-3 border-t border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 font-bold">
                      <Video className="w-4 h-4" /> Salle en ligne (
                      {data.masterclass.meetingPlatform || "Google Meet / Zoom"}) :
                    </span>
                    <a
                      href={data.masterclass.onlineMeetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-extrabold text-white"
                    >
                      Ouvrir le lien du direct →
                    </a>
                  </div>
                )}
            </div>
          )}

        {data.status === "CONFIRMED" ? (
          <div className="space-y-6">
            <div className="no-print bg-emerald-50 border border-emerald-200 rounded-3xl p-6 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-emerald-950">
                Inscription confirmée — Bienvenue {data.buyerFullName} !
              </h1>
              <p className="text-sm text-emerald-800">
                Votre dépôt de{" "}
                <strong>{formatMoney(data.totalAmount, data.currency)}</strong> a
                été validé. Conservez votre Pass officiel avec QR Code ci-dessous.
              </p>
            </div>

            <div className="space-y-6">
              {data.tickets.map((t) => (
                <DigitalPassCard
                  key={t.id}
                  ticketNumber={t.ticketNumber}
                  referenceCode={data.referenceCode}
                  holderFullName={t.holderFullName}
                  holderPhone={t.holderPhone}
                  tierName={data.tierName}
                  status={t.status}
                  qrDataUrl={t.qrDataUrl}
                  masterclass={data.masterclass}
                />
              ))}
            </div>
          </div>
        ) : data.status === "PENDING_PAYMENT" ? (
          <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">
              Dépôt transmis — Validation en cours
            </h1>
            <p className="text-sm text-stone-600 max-w-md mx-auto">
              Référence : <strong>{data.referenceCode}</strong>.
              {data.payment?.customerSubmittedRef ? (
                <>
                  {" "}
                  Votre référence Mobile Money (
                  <strong>{data.payment.customerSubmittedRef}</strong>) a bien
                  été reçue ! Dès vérification par Coach Estelle, votre Pass QR
                  Code s&apos;affichera automatiquement ici (vous pourrez aussi
                  le retrouver à tout moment via le bouton{" "}
                  <strong>Connexion</strong> en haut du site).
                </>
              ) : (
                <>
                  {" "}
                  Finalisez votre dépôt Mobile Money pour débloquer votre Pass QR
                  Code.
                </>
              )}
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href={`/checkout/return/${encodeURIComponent(
                  data.referenceCode
                )}`}
                className="rounded-xl bg-stone-900 text-white font-bold px-5 py-2.5 text-xs"
              >
                Actualiser mon statut
              </Link>
              {data.payment?.checkoutUrl &&
                !data.payment?.customerSubmittedRef && (
                  <a
                    href={data.payment.checkoutUrl}
                    className="rounded-xl border border-stone-300 text-stone-800 font-bold px-5 py-2.5 text-xs"
                  >
                    Saisir ma référence de dépôt
                  </a>
                )}
            </div>
          </div>
        ) : (
          <div className="bg-white border border-red-200 rounded-3xl p-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <XCircle className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900">
              Paiement non abouti ou annulé
            </h1>
            <Link
              href={`/m/${data.masterclass.slug}#reserver`}
              className="inline-block rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold px-6 py-3 text-sm"
            >
              Réessayer l&apos;inscription
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
