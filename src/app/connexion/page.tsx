"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Lock,
  MessageCircle,
  Search,
  Ticket,
  UserCheck,
  Video,
} from "lucide-react";
import { formatDateFr, formatMoney } from "@/config/constants";

interface ParticipantRegResult {
  referenceCode: string;
  buyerFullName: string;
  status: string;
  totalAmount: number;
  currency: string;
  tierName: string;
  masterclassTitle: string;
  startDate: string;
  format: string;
  meetingPlatform?: string | null;
  onlineMeetingUrl?: string | null;
  whatsappGroupUrl?: string | null;
  ticketNumbers: string[];
  paymentStatus: string;
}

export default function ConnexionUnifiedPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"PARTICIPANT" | "COACH">("PARTICIPANT");

  // États Participant
  const [identifier, setIdentifier] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [results, setResults] = useState<ParticipantRegResult[] | null>(null);

  // États Coach / Admin (jamais pré-rempli pour la sécurité)
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleParticipantLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    setResults(null);
    setSearching(true);
    try {
      const res = await fetch("/api/public/participant/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSearchError(data.error || "Aucune inscription trouvée.");
      } else {
        setResults(data.registrations || []);
      }
    } catch {
      setSearchError("Erreur réseau.");
    } finally {
      setSearching(false);
    }
  };

  const handleCoachLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Identifiants incorrects.");
        setLoggingIn(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setLoginError("Erreur réseau.");
      setLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8ff] py-10 px-4 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-600 hover:text-violet-800"
        >
          <ArrowLeft className="w-4 h-4" /> Retour à l&apos;accueil Masterclass
        </Link>

        <div className="bg-white rounded-3xl border border-violet-200 shadow-xl shadow-violet-100 overflow-hidden">
          {/* Sélecteur d'onglets Participant vs Coach */}
          <div className="grid grid-cols-2 bg-violet-50 p-1.5 gap-1.5 border-b border-violet-100">
            <button
              type="button"
              onClick={() => setTab("PARTICIPANT")}
              className={`flex items-center justify-center gap-2 rounded-2xl py-3 px-3 text-xs font-extrabold transition ${
                tab === "PARTICIPANT"
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-sm"
                  : "text-slate-600 hover:text-violet-800"
              }`}
            >
              <Ticket className="w-4 h-4" />
              Accès Participant
            </button>
            <button
              type="button"
              onClick={() => setTab("COACH")}
              className={`flex items-center justify-center gap-2 rounded-2xl py-3 px-3 text-xs font-extrabold transition ${
                tab === "COACH"
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-sm"
                  : "text-slate-600 hover:text-violet-800"
              }`}
            >
              <Lock className="w-4 h-4" />
              Espace Coach / Admin
            </button>
          </div>

          {tab === "PARTICIPANT" ? (
            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                  Retrouver mon Pass & Lien Groupe WhatsApp
                </h1>
                <p className="text-xs text-slate-500">
                  Entrez le numéro de téléphone (ex: <code>688401501</code>),
                  l&apos;email ou la référence utilisée lors de votre paiement.
                </p>
              </div>

              <form onSubmit={handleParticipantLookup} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Votre numéro Mobile Money, Email ou Réf MC-..."
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 px-4 py-3 text-sm focus:border-violet-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={searching}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white font-extrabold py-3.5 text-sm transition"
                >
                  {searching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  Accéder à ma réservation
                </button>
              </form>

              {searchError && (
                <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 text-xs font-bold text-red-700">
                  {searchError}
                </div>
              )}

              {results && (
                <div className="space-y-4 pt-2">
                  {results.map((r) => (
                    <div
                      key={r.referenceCode}
                      className="rounded-2xl border border-violet-200 bg-violet-50/60 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-mono font-bold text-slate-500">
                            {r.referenceCode}
                          </p>
                          <h3 className="text-sm font-extrabold text-slate-900">
                            {r.masterclassTitle}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {formatDateFr(r.startDate)} •{" "}
                            {formatMoney(r.totalAmount, r.currency)}
                          </p>
                        </div>
                        {r.status === "CONFIRMED" ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 text-teal-800 px-2.5 py-1 text-[11px] font-extrabold">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Confirmé
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 text-violet-800 px-2.5 py-1 text-[11px] font-extrabold">
                            <Clock className="w-3.5 h-3.5" /> En vérification
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 pt-1">
                        {r.whatsappGroupUrl && (
                          <a
                            href={r.whatsappGroupUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold py-2.5 px-4 text-xs transition"
                          >
                            <MessageCircle className="w-4 h-4" />
                            Rejoindre le Groupe WhatsApp de la Masterclass
                          </a>
                        )}

                        {r.onlineMeetingUrl && (
                          <a
                            href={r.onlineMeetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2.5 px-4 text-xs transition"
                          >
                            <Video className="w-4 h-4" />
                            Lien Direct {r.meetingPlatform || "Google Meet / Zoom"}
                          </a>
                        )}

                        <Link
                          href={`/checkout/return/${encodeURIComponent(
                            r.referenceCode
                          )}`}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold py-2.5 px-4 text-xs transition"
                        >
                          Ouvrir mon Pass QR Code{" "}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                  Connexion Coach Estelle & Admin
                </h1>
                <p className="text-xs text-slate-500">
                  Validez les dépôts Orange/MTN, téléversez vos photos et gérez
                  vos masterclasses.
                </p>
              </div>

              <form onSubmit={handleCoachLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Coach / Admin
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="votre-email@domaine.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-violet-300 px-4 py-3 text-sm focus:border-violet-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-violet-300 px-4 py-3 text-sm focus:border-violet-600 focus:outline-none"
                  />
                </div>

                {loginError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-bold text-red-700">
                    {loginError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white font-extrabold py-3.5 text-sm transition"
                >
                  {loggingIn ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserCheck className="w-4 h-4" />
                  )}
                  Entrer dans le Tableau de Bord
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
