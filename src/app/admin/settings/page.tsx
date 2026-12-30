"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Save, ShieldCheck } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";

export default function AdminPaymentSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const [activeProvider, setActiveProvider] = useState<
    "SANDBOX_MOCK" | "FAPSHI" | "MONEYFUSION" | "DIRECT_MOMO"
  >("SANDBOX_MOCK");
  const [defaultCurrency, setDefaultCurrency] = useState<
    "XAF" | "XOF" | "EUR" | "USD"
  >("XAF");
  const [fapshiApiUser, setFapshiApiUser] = useState("");
  const [fapshiApiKey, setFapshiApiKey] = useState("");
  const [fapshiIsLive, setFapshiIsLive] = useState(false);
  const [moneyFusionApiUrl, setMoneyFusionApiUrl] = useState("");
  const [orangeMoneyNumber, setOrangeMoneyNumber] = useState("");
  const [orangeMoneyHolder, setOrangeMoneyHolder] = useState("");
  const [orangeUssdTemplate, setOrangeUssdTemplate] = useState("");
  const [mtnMomoNumber, setMtnMomoNumber] = useState("");
  const [mtnMomoHolder, setMtnMomoHolder] = useState("");
  const [mtnUssdTemplate, setMtnUssdTemplate] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings/payment")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          const s = d.settings;
          setActiveProvider(s.activeProvider || "SANDBOX_MOCK");
          setDefaultCurrency(s.defaultCurrency || "XAF");
          setFapshiApiUser(s.fapshiApiUser || "");
          setFapshiApiKey(s.fapshiApiKey || "");
          setFapshiIsLive(Boolean(s.fapshiIsLive));
          setMoneyFusionApiUrl(s.moneyFusionApiUrl || "");
          setOrangeMoneyNumber(s.orangeMoneyNumber || "");
          setOrangeMoneyHolder(s.orangeMoneyHolder || "");
          setOrangeUssdTemplate(s.orangeUssdTemplate || "");
          setMtnMomoNumber(s.mtnMomoNumber || "");
          setMtnMomoHolder(s.mtnMomoHolder || "");
          setMtnUssdTemplate(s.mtnUssdTemplate || "");
        }
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    const res = await fetch("/api/admin/settings/payment", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activeProvider,
        defaultCurrency,
        fapshiApiUser,
        fapshiApiKey,
        fapshiIsLive,
        moneyFusionApiUrl,
        orangeMoneyNumber,
        orangeMoneyHolder,
        orangeUssdTemplate,
        mtnMomoNumber,
        mtnMomoHolder,
        mtnUssdTemplate,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 3000);
    }
  };

  const providers = [
    {
      id: "FAPSHI" as const,
      title: "1. Fapshi (Recommandé Sans RCCM — Orange & MTN Zone XAF)",
      desc: "Inscription freelance/particulier sans papiers d'entreprise sur fapshi.com. Encaissement automatique Orange Money & MTN MoMo + émission instantanée du QR Code.",
    },
    {
      id: "MONEYFUSION" as const,
      title: "2. MoneyFusion / FusionPay (Sans RCCM — Afrique de l'Ouest & Centrale)",
      desc: "Profil particulier sur moneyfusion.net. Une seule URL d'API pour encaisser Orange Money, MTN MoMo, Wave et Moov automatiquement.",
    },
    {
      id: "DIRECT_MOMO" as const,
      title: "3. Direct Orange Money & MTN MoMo (Zéro compte tiers — Actif tout de suite)",
      desc: "Les clients envoient directement sur vos numéros Orange ou MTN et saisissent la référence SMS. Vous validez en 1 clic dans le tableau de bord.",
    },
    {
      id: "SANDBOX_MOCK" as const,
      title: "4. Mode Test / Démo (Simulateur Mobile Money)",
      desc: "Permet de tester tout le parcours d'achat et de génération du Pass QR Code avant de partager le lien.",
    },
  ];

  return (
    <div className="min-h-screen bg-violet-50">
      <AdminNav />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-violet-600" />
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl border border-violet-200 p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase text-violet-700">
                  <ShieldCheck className="w-4 h-4" /> Spécial Freelance / Sans RCCM
                </span>
                <h1 className="text-2xl font-black text-slate-900 mt-0.5">
                  Configuration Paiement Orange Money & MTN MoMo
                </h1>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Mode d&apos;encaissement actif
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {providers.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setActiveProvider(p.id)}
                    className={`rounded-2xl border-2 p-4 cursor-pointer transition ${
                      activeProvider === p.id
                        ? "border-violet-600 bg-violet-50/50"
                        : "border-violet-200 hover:border-violet-300"
                    }`}
                  >
                    <p className="text-sm font-extrabold text-slate-900">
                      {p.title}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {p.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {activeProvider === "FAPSHI" && (
              <div className="rounded-2xl bg-violet-50/60 border border-violet-200 p-5 space-y-4">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Clés API Fapshi (Dashboard Fapshi → Service)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      API User (<code>apiuser</code>)
                    </label>
                    <input
                      type="text"
                      value={fapshiApiUser}
                      onChange={(e) => setFapshiApiUser(e.target.value)}
                      placeholder="Ex: a1b2c3d4-..."
                      className="w-full rounded-xl border border-violet-300 bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      API Key (<code>apikey</code>)
                    </label>
                    <input
                      type="password"
                      value={fapshiApiKey}
                      onChange={(e) => setFapshiApiKey(e.target.value)}
                      placeholder="FAK_..."
                      className="w-full rounded-xl border border-violet-300 bg-white px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={fapshiIsLive}
                    onChange={(e) => setFapshiIsLive(e.target.checked)}
                  />
                  Activer le mode LIVE (décoché = mode Sandbox Fapshi)
                </label>
              </div>
            )}

            {activeProvider === "MONEYFUSION" && (
              <div className="rounded-2xl bg-violet-50/60 border border-violet-200 p-5 space-y-3">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Paramètre MoneyFusion (FusionPay)
                </h2>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    URL API MoneyFusion personnelle
                  </label>
                  <input
                    type="url"
                    value={moneyFusionApiUrl}
                    onChange={(e) => setMoneyFusionApiUrl(e.target.value)}
                    placeholder="https://www.pay.moneyfusion.net/VotreBoutique/..."
                    className="w-full rounded-xl border border-violet-300 bg-white px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {activeProvider === "DIRECT_MOMO" && (
              <div className="rounded-2xl bg-violet-50/60 border border-violet-200 p-5 space-y-4">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Vos numéros directs Orange Money & MTN Mobile Money
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-orange-700 mb-1">
                      Numéro Orange Money
                    </label>
                    <input
                      type="text"
                      value={orangeMoneyNumber}
                      onChange={(e) => setOrangeMoneyNumber(e.target.value)}
                      className="w-full rounded-xl border border-violet-300 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-orange-700 mb-1">
                      Nom affiché sur le compte Orange
                    </label>
                    <input
                      type="text"
                      value={orangeMoneyHolder}
                      onChange={(e) => setOrangeMoneyHolder(e.target.value)}
                      className="w-full rounded-xl border border-violet-300 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-yellow-700 mb-1">
                      Numéro MTN Mobile Money
                    </label>
                    <input
                      type="text"
                      value={mtnMomoNumber}
                      onChange={(e) => setMtnMomoNumber(e.target.value)}
                      className="w-full rounded-xl border border-violet-300 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-yellow-700 mb-1">
                      Nom affiché sur le compte MTN
                    </label>
                    <input
                      type="text"
                      value={mtnMomoHolder}
                      onChange={(e) => setMtnMomoHolder(e.target.value)}
                      className="w-full rounded-xl border border-violet-300 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-6 py-3 text-xs transition"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Enregistrer la configuration de paiement
              </button>
              {savedOk && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700">
                  <Check className="w-4 h-4" /> Mode de paiement mis à jour !
                </span>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
