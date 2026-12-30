"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Ticket,
} from "lucide-react";
import { formatMoney } from "@/config/constants";

export interface PublicTicketTierView {
  id: string;
  name: string;
  description: string;
  priceAmount: number;
  originalPriceAmount?: number | null;
  quota?: number | null;
  soldCount: number;
  perks: string[];
  remainingTierSeats: number;
}

export function MasterclassBookingSection({
  masterclassId,
  masterclassTitle,
  currency,
  status,
  remainingSeats,
  ticketTiers,
  depositNumbers,
}: {
  masterclassId: string;
  masterclassTitle: string;
  currency: string;
  status: string;
  remainingSeats: number;
  ticketTiers: PublicTicketTierView[];
  depositNumbers?: {
    orangeMoneyNumber: string;
    orangeMoneyHolder: string;
    mtnMomoNumber: string;
    mtnMomoHolder: string;
  };
}) {
  const firstAvailableTier =
    ticketTiers.find((t) => t.remainingTierSeats > 0) || ticketTiers[0];

  const [selectedTierId, setSelectedTierId] = useState<string>(
    firstAvailableTier?.id || ""
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [preferredOperator, setPreferredOperator] = useState<
    "ORANGE_MONEY" | "MTN_MOMO"
  >("ORANGE_MONEY");
  const [buyerFullName, setBuyerFullName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerCity, setBuyerCity] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [waitlistDone, setWaitlistDone] = useState<string | null>(null);

  const isSoldOut = status === "SOLD_OUT" || remainingSeats <= 0;
  const selectedTier =
    ticketTiers.find((t) => t.id === selectedTierId) || ticketTiers[0];
  const totalAmount = (selectedTier?.priceAmount || 0) * quantity;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      let utm = {};
      try {
        const rawUtm = sessionStorage.getItem("mc_utm_attribution");
        if (rawUtm) utm = JSON.parse(rawUtm);
      } catch {
        // ignore
      }

      const res = await fetch("/api/public/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          masterclassId,
          ticketTierId: selectedTier.id,
          quantity,
          buyerFullName,
          buyerPhone,
          buyerWhatsapp: buyerPhone,
          buyerEmail,
          buyerCity,
          preferredOperator,
          ...utm,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Impossible de lancer l'inscription.");
        setIsSubmitting(false);
        return;
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      setErrorMsg("Erreur réseau. Vérifiez votre connexion et réessayez.");
      setIsSubmitting(false);
    }
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/public/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          masterclassId,
          fullName: buyerFullName,
          phone: buyerPhone,
          whatsapp: buyerPhone,
          email: buyerEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Erreur lors de l'inscription.");
      } else {
        setWaitlistDone(data.message);
      }
    } catch {
      setErrorMsg("Erreur réseau.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSoldOut) {
    return (
      <section
        id="reserver"
        className="bg-white rounded-3xl border-2 border-violet-200 p-6 sm:p-10 shadow-lg shadow-violet-100"
      >
        <div className="max-w-xl mx-auto text-center">
          <span className="inline-block rounded-full bg-rose-100 text-rose-700 px-4 py-1 text-xs font-extrabold uppercase tracking-wider mb-3">
            Session Complète
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mb-2">
            Toutes les places ont été réservées !
          </h2>
          <p className="text-slate-600 text-sm mb-6">
            Inscrivez-vous sur la liste prioritaire pour être alerté(e) en
            premier dès l&apos;ouverture d&apos;une place.
          </p>

          {waitlistDone ? (
            <div className="rounded-2xl bg-teal-50 border border-teal-200 p-5 text-teal-800 font-semibold text-sm">
              {waitlistDone}
            </div>
          ) : (
            <form
              onSubmit={handleWaitlistSubmit}
              className="space-y-3 text-left"
            >
              <input
                type="text"
                required
                placeholder="Votre nom complet"
                value={buyerFullName}
                onChange={(e) => setBuyerFullName(e.target.value)}
                className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm focus:border-violet-500 focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Votre numéro WhatsApp / Téléphone"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm focus:border-violet-500 focus:outline-none"
              />
              <input
                type="email"
                placeholder="Votre email (optionnel)"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm focus:border-violet-500 focus:outline-none"
              />
              {errorMsg && (
                <p className="text-xs font-semibold text-rose-600">
                  {errorMsg}
                </p>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-bold py-3.5 text-sm transition"
              >
                {isSubmitting
                  ? "Inscription en cours..."
                  : "Rejoindre la liste d'attente prioritaire"}
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      id="reserver"
      className="scroll-mt-8 bg-white rounded-3xl border border-violet-200 shadow-xl shadow-violet-100/70 overflow-hidden"
    >
      {/* En-tête Dégradé Violet Léger & Rose Orchidée (Zéro Noir) */}
      <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 text-white px-6 py-6 sm:px-10 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-fuchsia-100 text-xs font-bold uppercase tracking-wider mb-1">
              <Ticket className="w-4 h-4" />
              Inscription & Billetterie Officielle
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Choisissez votre formule & validez votre accès
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white/20 backdrop-blur-sm px-3.5 py-2 text-xs font-semibold text-white">
            <ShieldCheck className="w-4 h-4 text-teal-200" />
            Pass QR + Groupe WhatsApp immédiat
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Colonne Gauche : Sélection du Palier */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-500">
            1. Sélectionnez votre Pass
          </h3>

          <div className="space-y-4">
            {ticketTiers.map((tier, index) => {
              const isSelected = tier.id === selectedTier?.id;
              const tierSoldOut = tier.remainingTierSeats <= 0;
              const isVip =
                tier.name.toLowerCase().includes("vip") ||
                (index === ticketTiers.length - 1 && ticketTiers.length > 1);

              return (
                <div
                  key={tier.id}
                  onClick={() => {
                    if (!tierSoldOut) {
                      setSelectedTierId(tier.id);
                      if (quantity > tier.remainingTierSeats) {
                        setQuantity(1);
                      }
                    }
                  }}
                  className={`relative rounded-2xl border-2 p-5 transition cursor-pointer ${
                    tierSoldOut
                      ? "opacity-50 cursor-not-allowed border-slate-200 bg-slate-50"
                      : isSelected
                      ? "border-violet-500 bg-violet-50/50 shadow-md shadow-violet-100"
                      : "border-violet-100 hover:border-violet-300 bg-white"
                  }`}
                >
                  {isVip && (
                    <span className="absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white px-3 py-0.5 text-[11px] font-extrabold uppercase shadow">
                      <Sparkles className="w-3 h-3" /> Accompagnement VIP
                    </span>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "border-violet-600 bg-violet-600"
                            : "border-violet-300"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-lg font-extrabold text-slate-800">
                          {tier.name}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {tier.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right pl-8 sm:pl-0">
                      {tier.originalPriceAmount &&
                        tier.originalPriceAmount > tier.priceAmount && (
                          <span className="block text-xs line-through text-slate-400 font-semibold">
                            {formatMoney(tier.originalPriceAmount, currency)}
                          </span>
                        )}
                      <span className="text-2xl font-black bg-gradient-to-r from-violet-700 to-fuchsia-600 bg-clip-text text-transparent">
                        {formatMoney(tier.priceAmount, currency)}
                      </span>
                      <span className="block text-[11px] font-semibold text-violet-500">
                        {tierSoldOut
                          ? "Épuisé"
                          : `${tier.remainingTierSeats} place(s) restante(s)`}
                      </span>
                    </div>
                  </div>

                  {tier.perks.length > 0 && (
                    <ul className="pl-8 grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2 border-t border-violet-100">
                      {tier.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-1.5 text-xs text-slate-600"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Colonne Droite : Formulaire Express & Paiement Orange / MTN */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleCheckout}
            className="rounded-2xl bg-violet-50/50 border border-violet-100 p-5 sm:p-6 space-y-4"
          >
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
              2. Vos coordonnées & Dépôt Mobile Money
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Opérateur Mobile Money choisi
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreferredOperator("ORANGE_MONEY")}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 py-2.5 px-3 text-xs font-extrabold transition ${
                    preferredOperator === "ORANGE_MONEY"
                      ? "border-violet-600 bg-violet-100/80 text-violet-900 shadow-sm"
                      : "border-violet-100 bg-white text-slate-600 hover:border-violet-200"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-orange-400 shrink-0" />
                  Orange Money
                </button>
                <button
                  type="button"
                  onClick={() => setPreferredOperator("MTN_MOMO")}
                  className={`flex items-center justify-center gap-2 rounded-xl border-2 py-2.5 px-3 text-xs font-extrabold transition ${
                    preferredOperator === "MTN_MOMO"
                      ? "border-fuchsia-500 bg-fuchsia-50 text-fuchsia-900 shadow-sm"
                      : "border-violet-100 bg-white text-slate-600 hover:border-violet-200"
                  }`}
                >
                  <span className="w-3 h-3 rounded-full bg-yellow-400 shrink-0" />
                  MTN MoMo
                </button>
              </div>

              {depositNumbers && (
                <div className="mt-2.5 rounded-xl bg-white border border-violet-200 p-3 text-xs space-y-1 text-slate-700 shadow-sm">
                  <p className="font-extrabold text-violet-700">
                    Numéro de dépôt officiel (
                    {preferredOperator === "ORANGE_MONEY"
                      ? "Orange Money"
                      : "MTN Mobile Money"}
                    ) :
                  </p>
                  <p className="font-mono text-sm font-black text-slate-800">
                    {preferredOperator === "ORANGE_MONEY"
                      ? depositNumbers.orangeMoneyNumber
                      : depositNumbers.mtnMomoNumber}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Nom affiché :{" "}
                    <strong className="text-violet-900">
                      {preferredOperator === "ORANGE_MONEY"
                        ? depositNumbers.orangeMoneyHolder
                        : depositNumbers.mtnMomoHolder}
                    </strong>
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom & Prénom *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Marie Nguema"
                  value={buyerFullName}
                  onChange={(e) => setBuyerFullName(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Places
                </label>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm font-bold focus:border-violet-500 focus:outline-none"
                >
                  {[1, 2, 3, 4, 5]
                    .filter(
                      (n) => n <= (selectedTier?.remainingTierSeats || 1)
                    )
                    .map((n) => (
                      <option key={n} value={n}>
                        {n} place{n > 1 ? "s" : ""}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Téléphone Mobile Money / WhatsApp *
              </label>
              <div className="relative">
                <Smartphone className="w-4 h-4 text-violet-400 absolute left-3.5 top-3" />
                <input
                  type="tel"
                  required
                  placeholder="Ex: +237 6 88 40 15 01"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white pl-10 pr-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="vous@email.com"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ville / Pays
                </label>
                <input
                  type="text"
                  placeholder="Ex: Douala"
                  value={buyerCity}
                  onChange={(e) => setBuyerCity(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl bg-white border border-violet-200 p-3.5 space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {selectedTier?.name} × {quantity}
                </span>
                <span>{masterclassTitle.slice(0, 24)}...</span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-violet-100">
                <span className="text-sm font-bold text-slate-800">
                  Total à régler
                </span>
                <span className="text-xl font-black text-violet-700">
                  {formatMoney(totalAmount, currency)}
                </span>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !selectedTier}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 disabled:opacity-60 text-white font-extrabold py-4 px-5 text-base shadow-lg shadow-violet-300/60 transition"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Ouverture du paiement...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Payer {formatMoney(totalAmount, currency)} maintenant
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
