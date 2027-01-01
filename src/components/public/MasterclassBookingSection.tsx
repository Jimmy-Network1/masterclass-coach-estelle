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
  Ticket,
} from "lucide-react";
import { formatMoney } from "@/config/constants";
import {
  COUNTRIES_CATALOG,
  detectCameroonOperator,
} from "@/config/locations";
import { SeatsProgressBar } from "./SeatsProgressBar";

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

function isRealCameroonPhone(digits: string): boolean {
  if (!/^6[256789]\d{7}$/.test(digits)) return false;
  if (/^(\d)\1{8}$/.test(digits) || /^6(\d)\1{7}$/.test(digits)) return false;
  return true;
}

export function MasterclassBookingSection({
  masterclassId,
  masterclassTitle,
  currency,
  status,
  remainingSeats,
  totalCapacity,
  confirmedSeatsCount,
  ticketTiers,
  depositNumbers,
}: {
  masterclassId: string;
  masterclassTitle: string;
  currency: string;
  status: string;
  remainingSeats: number;
  totalCapacity: number;
  confirmedSeatsCount: number;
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
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedDeposit, setCopiedDeposit] = useState(false);

  const activeCountry =
    COUNTRIES_CATALOG.find((c) => c.code === countryCode) ||
    COUNTRIES_CATALOG[0];

  const detectedCmOp =
    countryCode === "CM" ? detectCameroonOperator(localPhone) : null;

  // Contrôles stricts en direct par champ
  const nameWords = buyerFullName
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const isNameValid = nameWords.length >= 2;
  const nameError =
    touched.name && !isNameValid
      ? "Entrez votre Prénom et votre Nom (ex: Marie Nguema)."
      : null;

  const isPhoneValid =
    countryCode === "CM"
      ? isRealCameroonPhone(localPhone)
      : localPhone.length >= 8 && !/^(\d)\1{7,}$/.test(localPhone);
  const phoneError =
    touched.phone && !isPhoneValid
      ? countryCode === "CM"
        ? "Numéro invalide : 9 chiffres réels commençant par 65, 67, 68 ou 69."
        : "Entrez un numéro valide (minimum 8 chiffres)."
      : null;

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(
    buyerEmail.trim()
  );
  const emailError =
    touched.email && !isEmailValid
      ? "Adresse email invalide (ex: nom@gmail.com)."
      : null;

  const isCityValid =
    selectedCity !== "Autre ville" || customCity.trim().length >= 2;

  const isFormValid =
    isNameValid && isPhoneValid && isEmailValid && isCityValid;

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
    setLocalPhone("");
    const found = COUNTRIES_CATALOG.find((c) => c.code === newCode);
    if (found) {
      setSelectedCity(found.cities[0] || "Autre ville");
      setCustomCity("");
    }
  };

  const handlePhoneInput = (raw: string) => {
    const maxLen = activeCountry.phoneLength || 14;
    const digitsOnly = raw.replace(/[^\d]/g, "").slice(0, maxLen);
    setLocalPhone(digitsOnly);
    if (countryCode === "CM") {
      const autoOp = detectCameroonOperator(digitsOnly);
      if (autoOp) setPreferredOperator(autoOp);
    }
  };

  const handleNameInput = (raw: string) => {
    setBuyerFullName(raw.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ\s'-]/g, ""));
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

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, phone: true, email: true, city: true });
    setErrorMsg(null);

    if (!isFormValid) {
      setErrorMsg("Veuillez corriger les champs signalés en rouge ci-dessus.");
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

      const fullPhone =
        activeCountry.dialCode === "+"
          ? `+${localPhone}`
          : `${activeCountry.dialCode}${localPhone}`;
      const cityLabel = `${
        selectedCity === "Autre ville" ? customCity.trim() : selectedCity
      }, ${activeCountry.name}`;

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
          buyerCity: cityLabel,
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
      setErrorMsg("Erreur réseau. Vérifiez votre connexion.");
      setIsSubmitting(false);
    }
  };

  if (isSoldOut) {
    return (
      <section
        id="reserver"
        className="scroll-mt-20 bg-white rounded-2xl border border-purple-200 p-8 text-center shadow-sm"
      >
        <h2 className="text-xl font-extrabold text-slate-900">
          Cette session affiche complet !
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Rejoignez le groupe WhatsApp ci-dessous pour être informé(e) de la
          prochaine ouverture.
        </p>
      </section>
    );
  }

  return (
    <section
      id="reserver"
      className="scroll-mt-20 bg-white rounded-3xl border border-purple-200 shadow-lg overflow-hidden"
    >
      {/* En-tête sobre Violet Profond */}
      <div className="bg-[#4c1d95] text-white px-5 py-5 sm:px-8 sm:py-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-purple-200 text-[11px] font-bold uppercase tracking-wider">
            <Ticket className="w-3.5 h-3.5" /> Inscription & Paiement Officiel
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
            Validez votre place par Orange Money ou MTN MoMo
          </h2>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-purple-100">
          <ShieldCheck className="w-4 h-4 text-emerald-300" />
          Pass QR + Groupe WhatsApp
        </div>
      </div>

      <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* ÉTAPE 1 : FORMULES + JAUGE */}
        <div className="lg:col-span-6 space-y-4 min-w-0">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
            1. Choisissez votre Pass
          </h3>

          <div className="space-y-3">
            {ticketTiers.map((tier) => {
              const isSelected = tier.id === selectedTier?.id;
              const tierSoldOut = tier.remainingTierSeats <= 0;

              return (
                <div
                  key={tier.id}
                  onClick={() => {
                    if (!tierSoldOut) {
                      setSelectedTierId(tier.id);
                      if (quantity > tier.remainingTierSeats) setQuantity(1);
                    }
                  }}
                  className={`rounded-2xl border-2 p-4 sm:p-5 transition cursor-pointer ${
                    tierSoldOut
                      ? "opacity-50 cursor-not-allowed border-slate-200 bg-slate-50"
                      : isSelected
                      ? "border-[#5b21b6] bg-[#f5f3fa]"
                      : "border-purple-100 hover:border-purple-300 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`mt-1 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected
                            ? "border-[#5b21b6] bg-[#5b21b6]"
                            : "border-purple-300"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-base font-extrabold text-slate-900">
                          {tier.name}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {tier.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {tier.originalPriceAmount &&
                        tier.originalPriceAmount > tier.priceAmount && (
                          <span className="block text-[11px] line-through text-slate-400">
                            {formatMoney(tier.originalPriceAmount, currency)}
                          </span>
                        )}
                      <span className="text-lg sm:text-xl font-black text-[#4c1d95]">
                        {formatMoney(tier.priceAmount, currency)}
                      </span>
                    </div>
                  </div>

                  {tier.perks.length > 0 && (
                    <ul className="mt-3 pt-3 border-t border-purple-100 space-y-1.5 pl-6">
                      {tier.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-1.5 text-xs text-slate-600"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#5b21b6] shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          <SeatsProgressBar
            totalCapacity={totalCapacity}
            confirmedSeatsCount={confirmedSeatsCount}
          />
        </div>

        {/* ÉTAPE 2 : DÉPÔT ORANGE / MTN & FORMULAIRE STRICTEMENT CONTRÔLÉ */}
        <div className="lg:col-span-6 min-w-0">
          <form
            onSubmit={handleCheckout}
            noValidate
            className="rounded-2xl bg-[#f7f6fb] border border-purple-200/80 p-5 space-y-4"
          >
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
              2. Moyen de paiement & Coordonnées
            </h3>

            {/* Choix Orange Money / MTN MoMo avec vrais logos */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPreferredOperator("ORANGE_MONEY")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-2.5 transition ${
                  preferredOperator === "ORANGE_MONEY"
                    ? "border-orange-500 bg-white shadow-sm"
                    : "border-purple-100 bg-white/70 opacity-75"
                }`}
              >
                <span className="bg-black rounded-md px-2 py-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/uploads/brands/orange-money.png"
                    alt="Orange Money"
                    className="h-4 w-auto object-contain"
                  />
                </span>
                <span className="text-[11px] font-bold text-slate-800">
                  Orange Money
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPreferredOperator("MTN_MOMO")}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-2.5 transition ${
                  preferredOperator === "MTN_MOMO"
                    ? "border-yellow-500 bg-white shadow-sm"
                    : "border-purple-100 bg-white/70 opacity-75"
                }`}
              >
                <span className="bg-[#ffcc00] rounded-md px-1.5 py-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/uploads/brands/mtn-momo.png"
                    alt="MTN Mobile Money"
                    className="h-6 w-auto object-contain"
                  />
                </span>
                <span className="text-[11px] font-bold text-slate-800">
                  MTN Mobile Money
                </span>
              </button>
            </div>

            {/* Numéro de dépôt unique + Copier 1-clic */}
            <div className="rounded-xl bg-white border border-purple-200 p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase text-[#5b21b6]">
                  Numéro de dépôt{" "}
                  {preferredOperator === "ORANGE_MONEY"
                    ? "Orange Money"
                    : "MTN MoMo"}
                </p>
                <p className="font-mono text-sm font-black text-slate-900">
                  {activeDepositNumber}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  Titulaire : <strong>{activeDepositHolder}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyDeposit}
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-purple-100 hover:bg-purple-200 text-[#4c1d95] px-3 py-2 text-xs font-bold transition"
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

            {/* Prénom & Nom + Nombre de places */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                  <span>Prénom & Nom *</span>
                  {isNameValid && (
                    <span className="text-emerald-600 text-[11px]">✓ Valide</span>
                  )}
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Marie Nguema"
                  value={buyerFullName}
                  onChange={(e) => handleNameInput(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm focus:outline-none ${
                    nameError
                      ? "border-rose-400 focus:border-rose-500"
                      : "border-purple-200 focus:border-[#5b21b6]"
                  }`}
                />
                {nameError && (
                  <p className="text-[11px] font-semibold text-rose-600 mt-1">
                    {nameError}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Places
                </label>
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full rounded-xl border border-purple-200 bg-white px-2.5 py-2.5 text-base sm:text-sm font-bold focus:border-[#5b21b6] focus:outline-none"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pays *
                </label>
                <select
                  value={countryCode}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2.5 text-base sm:text-sm font-medium focus:border-[#5b21b6] focus:outline-none"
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
                  className="w-full rounded-xl border border-purple-200 bg-white px-3 py-2.5 text-base sm:text-sm font-medium focus:border-[#5b21b6] focus:outline-none"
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
                  className="w-full rounded-xl border border-purple-200 bg-white px-3.5 py-2.5 text-base sm:text-sm focus:border-[#5b21b6] focus:outline-none"
                />
              </div>
            )}

            {/* Numéro Mobile Money strict */}
            <div>
              <label className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Numéro Mobile Money / WhatsApp *</span>
                {isPhoneValid && (
                  <span className="text-emerald-600 text-[11px]">
                    ✓{" "}
                    {detectedCmOp === "ORANGE_MONEY"
                      ? "Orange Money"
                      : detectedCmOp === "MTN_MOMO"
                      ? "MTN MoMo"
                      : "Valide"}
                  </span>
                )}
              </label>
              <div
                className={`flex rounded-xl border bg-white overflow-hidden ${
                  phoneError
                    ? "border-rose-400"
                    : "border-purple-200 focus-within:border-[#5b21b6]"
                }`}
              >
                <span className="inline-flex items-center px-3 bg-purple-50 border-r border-purple-200 text-xs font-extrabold text-[#4c1d95] shrink-0">
                  {activeCountry.dialCode}
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder={
                    countryCode === "CM"
                      ? "699001122 (9 chiffres)"
                      : "Chiffres uniquement"
                  }
                  value={localPhone}
                  onChange={(e) => handlePhoneInput(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm font-mono focus:outline-none"
                />
              </div>
              {phoneError && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1">
                  {phoneError}
                </p>
              )}
            </div>

            {/* Email strict */}
            <div>
              <label className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1">
                <span>Adresse Email *</span>
                {isEmailValid && (
                  <span className="text-emerald-600 text-[11px]">✓ Valide</span>
                )}
              </label>
              <input
                type="email"
                required
                placeholder="vous@gmail.com"
                value={buyerEmail}
                onChange={(e) =>
                  setBuyerEmail(e.target.value.replace(/\s+/g, ""))
                }
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm focus:outline-none ${
                  emailError
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-purple-200 focus:border-[#5b21b6]"
                }`}
              />
              {emailError && (
                <p className="text-[11px] font-semibold text-rose-600 mt-1">
                  {emailError}
                </p>
              )}
            </div>

            {/* Total */}
            <div className="rounded-xl bg-white border border-purple-200 px-4 py-3 flex items-center justify-between">
              <div className="text-xs text-slate-600">
                <span className="font-bold text-slate-800 block">
                  Total à régler ({quantity} place{quantity > 1 ? "s" : ""})
                </span>
                <span className="truncate block max-w-[160px]">
                  {selectedTier?.name}
                </span>
              </div>
              <span className="text-xl font-black text-[#4c1d95]">
                {formatMoney(totalAmount, currency)}
              </span>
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
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#5b21b6] hover:bg-[#4c1d95] disabled:opacity-60 text-white font-extrabold py-4 px-5 text-sm sm:text-base shadow-md transition"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Redirection vers l&apos;étape de dépôt...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Confirmer & déposer {formatMoney(totalAmount, currency)}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
