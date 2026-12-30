"use client";

import { useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Ticket,
} from "lucide-react";
import { formatMoney } from "@/config/constants";
import {
  COUNTRIES_CATALOG,
  detectCameroonOperator,
} from "@/config/locations";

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
  const [countryCode, setCountryCode] = useState("CM");
  const [selectedCity, setSelectedCity] = useState("Douala");
  const [customCity, setCustomCity] = useState("");
  const [localPhone, setLocalPhone] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [waitlistDone, setWaitlistDone] = useState<string | null>(null);
  const [copiedDeposit, setCopiedDeposit] = useState(false);

  const activeCountry =
    COUNTRIES_CATALOG.find((c) => c.code === countryCode) ||
    COUNTRIES_CATALOG[0];

  const detectedCmOp =
    countryCode === "CM" ? detectCameroonOperator(localPhone) : null;

  const isSoldOut = status === "SOLD_OUT" || remainingSeats <= 0;
  const selectedTier =
    ticketTiers.find((t) => t.id === selectedTierId) || ticketTiers[0];
  const totalAmount = (selectedTier?.priceAmount || 0) * quantity;

  const activeDepositNumber =
    preferredOperator === "ORANGE_MONEY"
      ? depositNumbers?.orangeMoneyNumber || "+237 6 88 40 15 01"
      : depositNumbers?.mtnMomoNumber || "+237 6 82 87 78 73";

  const activeDepositHolder =
    preferredOperator === "ORANGE_MONEY"
      ? depositNumbers?.orangeMoneyHolder || "Estelle Sidonie Epse NGOM"
      : depositNumbers?.mtnMomoHolder || "Estelle Sidonie Epse NGOM";

  const handleCountryChange = (newCode: string) => {
    setCountryCode(newCode);
    const found = COUNTRIES_CATALOG.find((c) => c.code === newCode);
    if (found) {
      setSelectedCity(found.cities[0] || "Autre ville");
      setCustomCity("");
    }
  };

  const handlePhoneInput = (raw: string) => {
    // Filtrage strict : uniquement des chiffres
    const maxLen = activeCountry.phoneLength || 14;
    const digitsOnly = raw.replace(/[^\d]/g, "").slice(0, maxLen);
    setLocalPhone(digitsOnly);

    // Auto-sélection intelligente de l'opérateur au Cameroun
    if (countryCode === "CM") {
      const autoOp = detectCameroonOperator(digitsOnly);
      if (autoOp) {
        setPreferredOperator(autoOp);
      }
    }
  };

  const handleNameInput = (raw: string) => {
    // Filtrage strict : lettres, espaces, tirets, apostrophes uniquement
    const cleaned = raw.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s'-]/g, "");
    setBuyerFullName(cleaned);
  };

  const handleCopyDeposit = async () => {
    try {
      await navigator.clipboard.writeText(
        activeDepositNumber.replace(/\s+/g, "")
      );
      setCopiedDeposit(true);
      setTimeout(() => setCopiedDeposit(false), 2000);
    } catch {
      // ignore
    }
  };

  const buildFullPhone = () => {
    if (activeCountry.dialCode === "+") {
      return `+${localPhone}`;
    }
    return `${activeCountry.dialCode}${localPhone}`;
  };

  const buildCityLabel = () => {
    const cityPart =
      selectedCity === "Autre ville" ? customCity.trim() || "Autre" : selectedCity;
    return `${cityPart}, ${activeCountry.name}`;
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (buyerFullName.trim().split(/\s+/).filter(Boolean).length < 2) {
      setErrorMsg("Veuillez entrer votre Prénom ET votre Nom complet.");
      return;
    }
    if (countryCode === "CM" && !/^6\d{8}$/.test(localPhone)) {
      setErrorMsg(
        "Au Cameroun (+237), le numéro Mobile Money doit contenir exactement 9 chiffres et commencer par 6."
      );
      return;
    }
    if (localPhone.length < 8) {
      setErrorMsg("Veuillez entrer un numéro de téléphone valide.");
      return;
    }
    if (selectedCity === "Autre ville" && customCity.trim().length < 2) {
      setErrorMsg("Veuillez préciser le nom de votre ville.");
      return;
    }

    setIsSubmitting(true);
    try {
      let utm = {};
      try {
        const rawUtm = sessionStorage.getItem("mc_utm_attribution");
        if (rawUtm) utm = JSON.parse(rawUtm);
      } catch {
        // ignore
      }

      const fullPhone = buildFullPhone();
      const res = await fetch("/api/public/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          masterclassId,
          ticketTierId: selectedTier.id,
          quantity,
          buyerFullName: buyerFullName.trim(),
          buyerPhone: fullPhone,
          buyerWhatsapp: fullPhone,
          buyerEmail: buyerEmail.trim().toLowerCase(),
          buyerCity: buildCityLabel(),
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
      const fullPhone = buildFullPhone();
      const res = await fetch("/api/public/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          masterclassId,
          fullName: buyerFullName.trim(),
          phone: fullPhone,
          whatsapp: fullPhone,
          email: buyerEmail.trim(),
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
        className="scroll-mt-24 bg-white rounded-3xl border-2 border-violet-200 p-6 sm:p-10 shadow-lg shadow-violet-100"
      >
        <div className="max-w-xl mx-auto text-center">
          <span className="inline-block rounded-full bg-rose-100 text-rose-700 px-4 py-1 text-xs font-extrabold uppercase tracking-wider mb-3">
            Session Complète
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
            Toutes les places ont été réservées !
          </h2>
          <p className="text-slate-600 text-sm mb-6">
            Inscrivez-vous sur la liste prioritaire pour être alerté(e) en
            premier dès l&apos;ouverture de la prochaine session.
          </p>
          {waitlistDone ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-emerald-800 font-semibold text-sm">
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
                placeholder="Votre Prénom et Nom"
                value={buyerFullName}
                onChange={(e) => handleNameInput(e.target.value)}
                className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm focus:border-violet-500 focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Numéro WhatsApp (chiffres uniquement)"
                value={localPhone}
                onChange={(e) => handlePhoneInput(e.target.value)}
                className="w-full rounded-xl border border-violet-200 px-4 py-3 text-sm focus:border-violet-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-extrabold py-3.5 text-sm shadow-md"
              >
                {isSubmitting
                  ? "Inscription..."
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
      className="scroll-mt-24 bg-white rounded-3xl border border-violet-200 shadow-2xl shadow-violet-200/50 overflow-hidden"
    >
      {/* En-tête Tunnel de Paiement */}
      <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 text-white px-6 py-6 sm:px-10 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-fuchsia-100 text-xs font-extrabold uppercase tracking-wider mb-1">
              <Ticket className="w-4 h-4" />
              Inscription Rapide & Sécurisée
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Réservez votre place pour le 1er Janvier 2027
            </h2>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 px-4 py-2 text-xs font-bold text-white">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            Transactions vérifiées & Pass QR signé
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Colonne Gauche : Sélection du Pass */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
              Étape 1 • Choisissez votre formule
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Tarif spécial Nouvel An
            </span>
          </div>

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
                  className={`relative rounded-2xl border-2 p-5 transition-all duration-200 cursor-pointer ${
                    tierSoldOut
                      ? "opacity-50 cursor-not-allowed border-slate-200 bg-slate-50"
                      : isSelected
                      ? "border-violet-600 bg-violet-50/50 shadow-lg shadow-violet-200/50 -translate-y-0.5"
                      : "border-violet-100 hover:border-violet-300 bg-white"
                  }`}
                >
                  {isVip && (
                    <span className="absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white px-3 py-0.5 text-[11px] font-extrabold uppercase shadow">
                      <Sparkles className="w-3 h-3" /> Recommandé VIP
                    </span>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition ${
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
                        <h4 className="text-lg font-extrabold text-slate-900">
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
                      <span className="block text-[11px] font-bold text-violet-600">
                        {tierSoldOut
                          ? "Épuisé"
                          : `${tier.remainingTierSeats} places disponibles`}
                      </span>
                    </div>
                  </div>

                  {tier.perks.length > 0 && (
                    <ul className="pl-8 grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-3 border-t border-violet-100">
                      {tier.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-1.5 text-xs text-slate-600 font-medium"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-violet-600 shrink-0 mt-0.5" />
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

        {/* Colonne Droite : Choix Opérateur + Formulaire Filtré & Menus Déroulants */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleCheckout}
            className="rounded-3xl bg-violet-50/50 border border-violet-200/80 p-5 sm:p-6 space-y-4"
          >
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
              Étape 2 • Paiement Mobile Money & Coordonnées
            </h3>

            {/* Sélecteur visuel avec VRAIS logos */}
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPreferredOperator("ORANGE_MONEY")}
                  className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 transition-all duration-200 ${
                    preferredOperator === "ORANGE_MONEY"
                      ? "border-orange-500 bg-white shadow-md shadow-orange-200/60 scale-[1.02]"
                      : "border-violet-100 bg-white/70 hover:border-violet-300 opacity-80"
                  }`}
                >
                  <div className="bg-black rounded-lg px-2.5 py-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/uploads/brands/orange-money.png"
                      alt="Orange Money"
                      className="h-5 w-auto object-contain"
                    />
                  </div>
                  <span className="text-[11px] font-extrabold text-slate-800">
                    Orange Money
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPreferredOperator("MTN_MOMO")}
                  className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 transition-all duration-200 ${
                    preferredOperator === "MTN_MOMO"
                      ? "border-yellow-500 bg-white shadow-md shadow-yellow-200/70 scale-[1.02]"
                      : "border-violet-100 bg-white/70 hover:border-violet-300 opacity-80"
                  }`}
                >
                  <div className="bg-[#ffcc00] rounded-lg px-2 py-0.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/uploads/brands/mtn-momo.png"
                      alt="MTN Mobile Money"
                      className="h-7 w-auto object-contain"
                    />
                  </div>
                  <span className="text-[11px] font-extrabold text-slate-800">
                    MTN Mobile Money
                  </span>
                </button>
              </div>

              <div className="rounded-2xl bg-white border border-violet-200 p-3.5 flex items-center justify-between gap-2 shadow-sm">
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-violet-600">
                    Numéro de dépôt{" "}
                    {preferredOperator === "ORANGE_MONEY"
                      ? "Orange Money"
                      : "MTN MoMo"}
                  </p>
                  <p className="font-mono text-sm font-black text-slate-900">
                    {activeDepositNumber}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    Nom : <strong>{activeDepositHolder}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyDeposit}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-800 px-3 py-2 text-xs font-extrabold transition"
                >
                  {copiedDeposit ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copié
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copier
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Nom & Places */}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Prénom & Nom *
                </label>
                <input
                  type="text"
                  required
                  minLength={4}
                  maxLength={80}
                  placeholder="Ex: Marie Nguema"
                  value={buyerFullName}
                  onChange={(e) => handleNameInput(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm focus:border-violet-600 focus:ring-2 focus:ring-violet-200 focus:outline-none transition"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Places
                </label>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm font-bold focus:border-violet-600 focus:outline-none"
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

            {/* Menus déroulants PAYS & VILLE */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pays de résidence *
                </label>
                <select
                  value={countryCode}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm font-semibold focus:border-violet-600 focus:outline-none"
                >
                  {COUNTRIES_CATALOG.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.dialCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ville *
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm font-semibold focus:border-violet-600 focus:outline-none"
                >
                  {activeCountry.cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedCity === "Autre ville" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Précisez votre ville *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nom de votre ville"
                  value={customCity}
                  onChange={(e) =>
                    setCustomCity(
                      e.target.value.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s'-]/g, "")
                    )
                  }
                  className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm focus:border-violet-600 focus:outline-none"
                />
              </div>
            )}

            {/* Numéro Téléphone filtré strictement par indicatif */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Numéro Mobile Money / WhatsApp *
              </label>
              <div className="flex rounded-xl border border-violet-200 bg-white overflow-hidden focus-within:border-violet-600 focus-within:ring-2 focus-within:ring-violet-200 transition">
                <span className="inline-flex items-center px-3 bg-violet-50 border-r border-violet-200 text-xs font-extrabold text-violet-800 shrink-0">
                  {activeCountry.dialCode}
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder={
                    countryCode === "CM"
                      ? "699001122 (9 chiffres)"
                      : "Votre numéro (chiffres uniquement)"
                  }
                  value={localPhone}
                  onChange={(e) => handlePhoneInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono focus:outline-none"
                />
              </div>
              {countryCode === "CM" && localPhone.length > 0 && (
                <p className="mt-1 text-[11px] font-semibold">
                  {!/^6\d{8}$/.test(localPhone) ? (
                    <span className="text-slate-500">
                      Format Cameroun : 9 chiffres commençant par 6 (
                      {localPhone.length}/9)
                    </span>
                  ) : detectedCmOp === "ORANGE_MONEY" ? (
                    <span className="text-orange-600">
                      ✓ Numéro Orange Money Cameroun reconnu
                    </span>
                  ) : detectedCmOp === "MTN_MOMO" ? (
                    <span className="text-amber-600">
                      ✓ Numéro MTN Mobile Money Cameroun reconnu
                    </span>
                  ) : (
                    <span className="text-emerald-600">
                      ✓ Format mobile Cameroun valide
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Adresse Email (réception du Pass QR) *
              </label>
              <input
                type="email"
                required
                placeholder="vous@gmail.com"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value.trim())}
                className="w-full rounded-xl border border-violet-200 bg-white px-3.5 py-2.5 text-sm focus:border-violet-600 focus:ring-2 focus:ring-violet-200 focus:outline-none transition"
              />
            </div>

            <div className="rounded-2xl bg-white border border-violet-200 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {selectedTier?.name} × {quantity}
                </span>
                <span className="truncate max-w-[140px]">
                  {masterclassTitle}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-violet-100">
                <span className="text-sm font-bold text-slate-800">
                  Total à débourser
                </span>
                <span className="text-xl font-black text-violet-700">
                  {formatMoney(totalAmount, currency)}
                </span>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !selectedTier}
              className="btn-shimmer w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 disabled:opacity-60 text-white font-extrabold py-4 px-5 text-base shadow-xl shadow-violet-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all ring-1 ring-white/25"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Ouverture de l&apos;étape de dépôt...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Continuer vers le dépôt ({formatMoney(totalAmount, currency)})
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
