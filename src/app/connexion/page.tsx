"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Search,
  Ticket,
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

export default function ParticipantAccessPage() {
  const [identifier, setIdentifier] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [results, setResults] = useState<ParticipantRegResult[] | null>(null);

  const handleParticipantLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    setResults(null);
    if (identifier.trim().length < 6) {
      setSearchError(
        "Veuillez saisir votre numéro de téléphone (9 chiffres), email ou référence MC-..."
      );
      return;
    }
    setSearching(true);
    try {
      const res = await fetch("/api/public/participant/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSearchError(data.error || "Aucune inscription trouvée.");
      } else {
        setResults(data.registrations || []);
      }
    } catch {
      setSearchError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip bg-[#f7f6fb] py-10 px-4 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4c1d95] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Retour à la page Masterclass
        </Link>

        <div className="bg-white rounded-2xl border border-purple-200/80 shadow-lg overflow-hidden">
          <div className="bg-[#4c1d95] text-white px-6 py-5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold">
                Retrouver mon Pass & Accès Direct
              </h1>
              <p className="text-xs text-purple-200">
                Espace réservé aux participants inscrits
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Saisissez le <strong>numéro Mobile Money</strong>, l&apos;
              <strong>adresse email</strong> ou la{" "}
              <strong>référence de commande</strong> utilisé lors de votre
              inscription.
            </p>

            <form onSubmit={handleParticipantLookup} className="space-y-3">
              <input
                type="text"
                required
                minLength={6}
                placeholder="Ex: 699001122 ou MC-2027-XXXX"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full rounded-xl border border-purple-200 px-4 py-3 text-base sm:text-sm focus:border-[#5b21b6] focus:outline-none"
              />
              <button
                type="submit"
                disabled={searching}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#5b21b6] hover:bg-[#4c1d95] text-white font-bold py-3.5 text-sm transition"
              >
                {searching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Rechercher mon inscription
              </button>
            </form>

            {searchError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs font-bold text-rose-700">
                {searchError}
              </div>
            )}

            {results && (
              <div className="space-y-4 pt-2">
                {results.map((r) => (
                  <div
                    key={r.referenceCode}
                    className="rounded-2xl border border-purple-100 bg-[#f7f6fb] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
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
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-1 text-[11px] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Confirmé
                        </span>
                      ) : (
                        <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 px-2.5 py-1 text-[11px] font-bold">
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
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-bold py-2.5 px-4 text-xs transition"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/uploads/brands/whatsapp.png"
                            alt="WhatsApp"
                            className="w-4 h-4 rounded"
                          />
                          Rejoindre le Groupe WhatsApp
                        </a>
                      )}

                      {r.onlineMeetingUrl && (
                        <a
                          href={r.onlineMeetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 text-xs transition"
                        >
                          <Video className="w-4 h-4" />
                          Rejoindre sur {r.meetingPlatform || "Zoom / Meet"}
                        </a>
                      )}

                      <Link
                        href={`/checkout/return/${encodeURIComponent(
                          r.referenceCode
                        )}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4c1d95] hover:bg-[#3b0764] text-white font-bold py-2.5 px-4 text-xs transition"
                      >
                        Ouvrir mon Pass QR Code
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
