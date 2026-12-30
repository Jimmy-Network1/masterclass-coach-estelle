"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Check, Copy, Loader2, PhoneCall, Send } from "lucide-react";
import { formatMoney } from "@/config/constants";

export default function DirectMobileMoneyCheckoutPage() {
  const params = useParams<{ referenceCode: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialOp =
    searchParams.get("op") === "MTN_MOMO" ? "MTN_MOMO" : "ORANGE_MONEY";

  const [operator, setOperator] = useState<"ORANGE_MONEY" | "MTN_MOMO">(
    initialOp
  );
  const [config, setConfig] = useState<{
    orangeMoneyNumber?: string;
    orangeMoneyHolder?: string;
    orangeUssdTemplate?: string;
    mtnMomoNumber?: string;
    mtnMomoHolder?: string;
    mtnUssdTemplate?: string;
    registration?: {
      totalAmount: number;
      currency: string;
      buyerFullName: string;
      masterclass: { title: string };
    };
  } | null>(null);
  const [smsRef, setSmsRef] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(
      `/api/public/checkout/direct-momo?ref=${encodeURIComponent(
        params.referenceCode
      )}`
    )
      .then((r) => r.json())
      .then((d) => setConfig(d))
      .catch(() => null);
  }, [params.referenceCode]);

  const activeNumber =
    operator === "ORANGE_MONEY"
      ? config?.orangeMoneyNumber || ""
      : config?.mtnMomoNumber || "";
  const activeHolder =
    operator === "ORANGE_MONEY"
      ? config?.orangeMoneyHolder || "Organisateur"
      : config?.mtnMomoHolder || "Organisateur";
  const amount = config?.registration?.totalAmount || 0;
  const currency = config?.registration?.currency || "XAF";

  const ussdRaw =
    operator === "ORANGE_MONEY"
      ? (config?.orangeUssdTemplate || "#150#").replace("{AMOUNT}", String(amount))
      : (config?.mtnUssdTemplate || "*126#").replace("{AMOUNT}", String(amount));

  const copyNumber = async () => {
    await navigator.clipboard.writeText(activeNumber.replace(/\s+/g, ""));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/checkout/direct-momo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceCode: params.referenceCode,
          operatorChosen: operator,
          customerSubmittedRef: smsRef,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'envoi");
        setSubmitting(false);
        return;
      }
      router.push(
        `/checkout/return/${encodeURIComponent(params.referenceCode)}`
      );
    } catch {
      setError("Erreur réseau.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8ff] flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-violet-200 shadow-xl shadow-violet-100 overflow-hidden">
        <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 text-white p-6">
          <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-100">
            Dépôt Direct Mobile Money • Réf {params.referenceCode}
          </span>
          <h1 className="text-xl font-extrabold mt-1">
            Réglez {formatMoney(amount, currency)} via Orange ou MTN
          </h1>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setOperator("ORANGE_MONEY")}
              className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 py-3 px-2 transition ${
                operator === "ORANGE_MONEY"
                  ? "border-orange-500 bg-orange-50/70 shadow-sm"
                  : "border-violet-100 bg-white opacity-75"
              }`}
            >
              <span className="bg-black rounded-lg px-2.5 py-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/uploads/brands/orange-money.png"
                  alt="Orange Money"
                  className="h-5 w-auto object-contain"
                />
              </span>
              <span className="text-[11px] font-extrabold text-slate-800">
                Orange Money
              </span>
            </button>
            <button
              type="button"
              onClick={() => setOperator("MTN_MOMO")}
              className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 py-3 px-2 transition ${
                operator === "MTN_MOMO"
                  ? "border-yellow-500 bg-yellow-50/70 shadow-sm"
                  : "border-violet-100 bg-white opacity-75"
              }`}
            >
              <span className="bg-[#ffcc00] rounded-lg px-2 py-0.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/uploads/brands/mtn-momo.png"
                  alt="MTN Mobile Money"
                  className="h-7 w-auto object-contain"
                />
              </span>
              <span className="text-[11px] font-extrabold text-slate-800">
                MTN Mobile Money
              </span>
            </button>
          </div>

          <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-stone-500">Numéro bénéficiaire :</p>
                <p className="text-lg font-black text-stone-900">{activeNumber}</p>
                <p className="text-xs text-stone-600">Nom : {activeHolder}</p>
              </div>
              <button
                type="button"
                onClick={copyNumber}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-300 px-3 py-2 text-xs font-bold text-stone-800 hover:bg-stone-100"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Copié
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copier
                  </>
                )}
              </button>
            </div>

            <a
              href={`tel:${encodeURIComponent(ussdRaw)}`}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-800 font-extrabold py-2.5 text-xs transition"
            >
              <PhoneCall className="w-4 h-4" />
              Composer le code USSD ({ussdRaw}) sur mobile
            </a>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block text-xs font-bold text-stone-800">
              Après le transfert, collez ici l&apos;ID / Référence du SMS reçu (ou
              votre numéro ayant envoyé le paiement) *
            </label>
            <input
              type="text"
              required
              minLength={6}
              maxLength={40}
              placeholder="Ex: MP261230.1045.A12345"
              value={smsRef}
              onChange={(e) =>
                setSmsRef(
                  e.target.value.replace(/[^A-Za-z0-9._-]/g, "").toUpperCase()
                )
              }
              className="w-full rounded-xl border border-violet-300 px-4 py-3 text-sm font-mono focus:border-violet-600 focus:outline-none"
            />
            {error && <p className="text-xs text-red-600 font-bold">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white font-extrabold py-3.5 text-sm transition"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Confirmer mon transfert & obtenir mon billet
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
