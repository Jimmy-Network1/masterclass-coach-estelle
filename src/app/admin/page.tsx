"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  QrCode,
  Share2,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { formatMoney, formatShortDateFr } from "@/config/constants";

interface DashboardData {
  totalRevenue: number;
  currency: string;
  confirmedSeats: number;
  totalCapacity: number;
  fillRate: number;
  checkedInCount: number;
  totalPassesIssued: number;
  awaitingVerificationCount: number;
  waitlistCount: number;
  forumAttribution: Array<{
    source: string;
    clicks: number;
    initiatedRegistrations: number;
    confirmedSales: number;
    revenue: number;
    conversionRate: number;
  }>;
  recentRegistrations: Array<{
    id: string;
    referenceCode: string;
    buyerFullName: string;
    buyerPhone: string;
    buyerEmail: string;
    quantity: number;
    totalAmount: number;
    currency: string;
    utmSource?: string | null;
    status: string;
    createdAt: string;
    ticketTier: { name: string };
    payments: Array<{
      provider: string;
      status: string;
      paymentMethod?: string | null;
      customerSubmittedRef?: string | null;
    }>;
    ticketPasses: Array<{ ticketNumber: string; status: string }>;
  }>;
  masterclasses: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
  }>;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [forumTag, setForumTag] = useState("whatsapp_forum_1");
  const [copiedLink, setCopiedLink] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/dashboard");
    if (res.ok) {
      setStats(await res.json());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const activeMc =
    stats?.masterclasses.find(
      (m) => m.status === "PUBLISHED" || m.status === "SOLD_OUT"
    ) || stats?.masterclasses[0];

  const shareableUrl =
    typeof window !== "undefined" && activeMc
      ? `${window.location.origin}/m/${activeMc.slug}?utm_source=${encodeURIComponent(
          forumTag.trim().replace(/\s+/g, "_").toLowerCase() || "forum"
        )}`
      : "";

  const copyForumUrl = async () => {
    if (!shareableUrl) return;
    await navigator.clipboard.writeText(shareableUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleApproveRegistration = async (regId: string) => {
    setApprovingId(regId);
    const res = await fetch(`/api/admin/registrations/${regId}/approve`, {
      method: "POST",
    });
    if (res.ok) {
      await loadStats();
    }
    setApprovingId(null);
  };

  return (
    <div className="min-h-screen bg-[#faf8ff]">
      <AdminNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Générateur de Lien Traceur pour les Forums */}
        {activeMc && (
          <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 text-white rounded-3xl p-6 shadow-lg shadow-violet-200 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-fuchsia-100 text-xs font-extrabold uppercase tracking-wider">
                <Share2 className="w-4 h-4" /> Lien prêt à partager dans vos forums
              </span>
              <h1 className="text-xl sm:text-2xl font-black">
                {activeMc.title}
              </h1>
              <p className="text-xs text-violet-100">
                Nommez le groupe ou forum ci-contre pour mesurer automatiquement
                combien de clics et de ventes il vous rapporte.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="text"
                value={forumTag}
                onChange={(e) => setForumTag(e.target.value)}
                placeholder="Nom du forum (ex: groupe_femmes_affaires)"
                className="rounded-xl bg-white/20 border border-white/30 px-3.5 py-2.5 text-xs text-white placeholder:text-violet-100 focus:outline-none focus:border-white"
              />
              <button
                type="button"
                onClick={copyForumUrl}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-violet-50 text-violet-700 font-extrabold px-4 py-2.5 text-xs transition shrink-0 shadow"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-teal-600" /> Lien copié !
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copier le lien du forum
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {loading || !stats ? (
          <div className="py-16 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-violet-600" />
          </div>
        ) : (
          <>
            {/* Cartes KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-violet-200 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">
                    Recettes Confirmées
                  </span>
                  <Wallet className="w-5 h-5 text-teal-600" />
                </div>
                <p className="text-2xl font-black text-slate-900">
                  {formatMoney(stats.totalRevenue, stats.currency)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Paiements Mobile Money validés
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-violet-200 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">
                    Taux de Remplissage
                  </span>
                  <Users className="w-5 h-5 text-violet-600" />
                </div>
                <p className="text-2xl font-black text-slate-900">
                  {stats.confirmedSeats} / {stats.totalCapacity}{" "}
                  <span className="text-sm font-bold text-violet-600">
                    ({stats.fillRate}%)
                  </span>
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Liste d&apos;attente : {stats.waitlistCount} inscrit(s)
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-violet-200 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">
                    Pointage QR Jour J
                  </span>
                  <QrCode className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-2xl font-black text-slate-900">
                  {stats.checkedInCount} / {stats.totalPassesIssued}
                </p>
                <Link
                  href="/admin/checkin"
                  className="inline-block text-xs font-bold text-violet-700 hover:underline mt-1"
                >
                  Ouvrir le scanner d&apos;entrée →
                </Link>
              </div>

              <div className="bg-white rounded-2xl border border-violet-200 p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-bold uppercase">
                    Transferts à vérifier
                  </span>
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
                <p className="text-2xl font-black text-slate-900">
                  {stats.awaitingVerificationCount}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Validation 1-clic dans la liste ci-dessous
                </p>
              </div>
            </div>

            {/* Tableau d'Attribution des Forums */}
            <div className="bg-white rounded-3xl border border-violet-200 p-6 shadow-sm space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Performance par Forum / Canal de Partage
                </h2>
                <p className="text-xs text-slate-500">
                  Identifiez immédiatement quels groupes WhatsApp ou forums
                  convertissent le mieux.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-violet-200 text-slate-500 uppercase">
                      <th className="py-2.5 pr-4">Forum / Source</th>
                      <th className="py-2.5 px-3">Clics sur le lien</th>
                      <th className="py-2.5 px-3">Tentatives</th>
                      <th className="py-2.5 px-3">Ventes payées</th>
                      <th className="py-2.5 px-3">Conversion</th>
                      <th className="py-2.5 pl-3 text-right">Recettes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-violet-100">
                    {stats.forumAttribution.map((row) => (
                      <tr key={row.source} className="hover:bg-violet-50/60">
                        <td className="py-3 pr-4 font-bold text-slate-900">
                          {row.source}
                        </td>
                        <td className="py-3 px-3">{row.clicks}</td>
                        <td className="py-3 px-3">
                          {row.initiatedRegistrations}
                        </td>
                        <td className="py-3 px-3 font-bold text-teal-700">
                          {row.confirmedSales}
                        </td>
                        <td className="py-3 px-3">{row.conversionRate}%</td>
                        <td className="py-3 pl-3 text-right font-extrabold text-slate-900">
                          {formatMoney(row.revenue, stats.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Liste des Inscriptions & Validation 1-clic */}
            <div className="bg-white rounded-3xl border border-violet-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Inscriptions & Paiements Récents
                  </h2>
                  <p className="text-xs text-slate-500">
                    Suivez les billets QR émis et validez en 1 clic les
                    transferts directs si nécessaire.
                  </p>
                </div>

                <a
                  href="/api/admin/registrations/export"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 text-xs font-bold transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Exporter en Excel (CSV)
                </a>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-violet-200 text-slate-500 uppercase">
                      <th className="py-2.5 pr-3">Réf / Date</th>
                      <th className="py-2.5 px-3">Participant</th>
                      <th className="py-2.5 px-3">Formule</th>
                      <th className="py-2.5 px-3">Montant & Canal</th>
                      <th className="py-2.5 px-3">Statut</th>
                      <th className="py-2.5 pl-3 text-right">Action / Billet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-violet-100">
                    {stats.recentRegistrations.map((r) => {
                      const pay = r.payments[0];
                      return (
                        <tr key={r.id} className="hover:bg-violet-50/60">
                          <td className="py-3 pr-3">
                            <span className="font-mono font-bold text-slate-900 block">
                              {r.referenceCode}
                            </span>
                            <span className="text-slate-400">
                              {formatShortDateFr(r.createdAt)} •{" "}
                              {r.utmSource || "direct"}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-bold text-slate-900 block">
                              {r.buyerFullName}
                            </span>
                            <span className="text-slate-500">{r.buyerPhone}</span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-semibold text-slate-800">
                              {r.ticketTier.name} × {r.quantity}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span className="font-extrabold text-slate-900 block">
                              {formatMoney(r.totalAmount, r.currency)}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {pay?.paymentMethod || pay?.provider || "-"}
                              {pay?.customerSubmittedRef
                                ? ` (Réf SMS: ${pay.customerSubmittedRef})`
                                : ""}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            {r.status === "CONFIRMED" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 text-teal-800 px-2.5 py-0.5 font-bold">
                                <CheckCircle2 className="w-3 h-3" /> Payé
                              </span>
                            ) : r.status === "PENDING_PAYMENT" ? (
                              <span className="inline-block rounded-full bg-violet-100 text-violet-800 px-2.5 py-0.5 font-bold">
                                En attente
                              </span>
                            ) : (
                              <span className="inline-block rounded-full bg-violet-50 text-slate-600 px-2.5 py-0.5 font-bold">
                                {r.status}
                              </span>
                            )}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            {r.status === "CONFIRMED" ? (
                              <Link
                                href={`/checkout/return/${encodeURIComponent(
                                  r.referenceCode
                                )}`}
                                target="_blank"
                                className="inline-flex items-center gap-1 text-violet-700 font-bold hover:underline"
                              >
                                Voir Pass QR <ExternalLink className="w-3 h-3" />
                              </Link>
                            ) : r.status === "PENDING_PAYMENT" ? (
                              <button
                                type="button"
                                disabled={approvingId === r.id}
                                onClick={() => handleApproveRegistration(r.id)}
                                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 transition"
                              >
                                {approvingId === r.id ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Check className="w-3 h-3" />
                                )}
                                Valider & Émettre QR
                              </button>
                            ) : (
                              "-"
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
