"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ShieldCheck, Smartphone, XCircle } from "lucide-react";
import { formatMoney } from "@/config/constants";

export default function SimulateMobileMoneyPage() {
  const params = useParams<{ txId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const referenceCode = searchParams.get("ref") || "";
  const initialOp = searchParams.get("op") || "ORANGE_MONEY";

  const [operator, setOperator] = useState(initialOp);
  const [regInfo, setRegInfo] = useState<{
    buyerFullName: string;
    buyerPhone: string;
    totalAmount: number;
    currency: string;
    masterclassTitle: string;
  } | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!referenceCode) return;
    fetch(`/api/public/registrations/${encodeURIComponent(referenceCode)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setRegInfo({
            buyerFullName: d.buyerFullName,
            buyerPhone: d.buyerPhone,
            totalAmount: d.totalAmount,
            currency: d.currency,
            masterclassTitle: d.masterclass?.title || "Masterclass",
          });
        }
      })
      .catch(() => null);
  }, [referenceCode]);

  const triggerOutcome = async (outcome: "SUCCEEDED" | "FAILED") => {
    setProcessing(true);
    try {
      await fetch("/api/public/checkout/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerTxId: params.txId,
          referenceCode,
          outcome,
          operator,
          amount: regInfo?.totalAmount || 0,
        }),
      });
      router.push(`/checkout/return/${encodeURIComponent(referenceCode)}`);
    } catch {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-stone-200">
        <div className="bg-stone-950 text-white p-6 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 text-amber-300 px-3 py-1 text-[11px] font-extrabold uppercase">
            <ShieldCheck className="w-3.5 h-3.5" /> Passerelle Mobile Money (Mode Test)
          </span>
          <h1 className="text-xl font-extrabold mt-2">
            Validation Paiement Mobile
          </h1>
          <p className="text-xs text-stone-400 mt-1">
            Réf : {referenceCode}
          </p>
        </div>

        <div className="p-6 space-y-5">
          {regInfo && (
            <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Client :</span>
                <strong className="text-stone-900">{regInfo.buyerFullName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Numéro :</span>
                <strong className="text-stone-900">{regInfo.buyerPhone}</strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200">
                <span className="text-stone-700 font-bold">Montant débité :</span>
                <strong className="text-lg font-black text-amber-700">
                  {formatMoney(regInfo.totalAmount, regInfo.currency)}
                </strong>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-bold text-stone-600 mb-2">
              Canal simulé :
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOperator("ORANGE_MONEY")}
                className={`rounded-xl border-2 py-2.5 text-xs font-extrabold ${
                  operator === "ORANGE_MONEY"
                    ? "border-orange-500 bg-orange-50 text-orange-900"
                    : "border-stone-200 text-stone-600"
                }`}
              >
                Orange Money
              </button>
              <button
                type="button"
                onClick={() => setOperator("MTN_MOMO")}
                className={`rounded-xl border-2 py-2.5 text-xs font-extrabold ${
                  operator === "MTN_MOMO"
                    ? "border-yellow-500 bg-yellow-50 text-stone-900"
                    : "border-stone-200 text-stone-600"
                }`}
              >
                MTN Mobile Money
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
            <Smartphone className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              En production (avec <strong>Fapshi</strong> ou{" "}
              <strong>MoneyFusion</strong> activé dans <code>/admin/settings</code>),
              le client reçoit directement le push USSD Orange/MTN sur son téléphone.
            </span>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              disabled={processing}
              onClick={() => triggerOutcome("SUCCEEDED")}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 text-sm transition shadow-lg shadow-emerald-600/20"
            >
              {processing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              Confirmer le paiement Mobile Money (Succès)
            </button>

            <button
              type="button"
              disabled={processing}
              onClick={() => triggerOutcome("FAILED")}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-stone-100 hover:bg-red-50 text-stone-700 hover:text-red-700 font-bold py-2.5 text-xs transition"
            >
              <XCircle className="w-4 h-4" />
              Simuler une annulation / échec
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
