"use client";

import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Printer,
  Share2,
} from "lucide-react";
import { formatDateFr, formatTimeFr } from "@/config/constants";

export interface TicketPassCardProps {
  ticketNumber: string;
  referenceCode: string;
  holderFullName: string;
  holderPhone: string;
  tierName: string;
  status: string;
  qrDataUrl: string;
  masterclass: {
    title: string;
    startDate: string | Date;
    venueName: string;
    venueAddress: string;
    city: string;
    country: string;
    googleMapsUrl?: string | null;
  };
}

export function DigitalPassCard({
  ticketNumber,
  referenceCode,
  holderFullName,
  holderPhone,
  tierName,
  status,
  qrDataUrl,
  masterclass,
}: TicketPassCardProps) {
  const handleSaveToWhatsApp = () => {
    const ticketUrl = `${window.location.origin}/ticket/${encodeURIComponent(
      ticketNumber
    )}`;
    const text = `🎟️ *Mon Pass Officiel Masterclass PNL*\nÉvénement : ${
      masterclass.title
    }\nParticipant : ${holderFullName}\nCode Billet : *${ticketNumber}*\nDate : ${formatDateFr(
      masterclass.startDate
    )}\nAccès : ${masterclass.venueName}\n\nLien direct du Pass QR Code : ${ticketUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="print-ticket-card bg-white rounded-3xl border-2 border-violet-300 shadow-xl shadow-violet-200/50 overflow-hidden max-w-2xl mx-auto">
      <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 text-white px-6 py-5 flex items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-fuchsia-100">
            Pass Officiel d&apos;Accès • {tierName}
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold leading-snug mt-0.5">
            {masterclass.title}
          </h3>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold uppercase ${
            status === "VALID"
              ? "bg-white/20 text-white border border-white/40"
              : "bg-rose-500/30 text-white"
          }`}
        >
          {status === "VALID"
            ? "Valide"
            : status === "USED"
            ? "Déjà utilisé"
            : "Révoqué"}
        </span>
      </div>

      <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
        <div className="sm:col-span-7 space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-violet-400 font-bold">
              Participant(e)
            </p>
            <p className="text-xl font-black text-slate-800">{holderFullName}</p>
            <p className="text-xs text-slate-500">{holderPhone}</p>
          </div>

          <div className="space-y-2 pt-2 border-t border-dashed border-violet-200">
            <div className="flex items-start gap-2 text-xs text-slate-700">
              <Calendar className="w-4 h-4 text-violet-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-800 capitalize">
                  {formatDateFr(masterclass.startDate)}
                </p>
                <p>Direct dès {formatTimeFr(masterclass.startDate)}</p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-xs text-slate-700">
              <MapPin className="w-4 h-4 text-fuchsia-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-800">
                  {masterclass.venueName}
                </p>
                <p>{masterclass.venueAddress}</p>
                {masterclass.googleMapsUrl && (
                  <a
                    href={masterclass.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-print inline-flex items-center gap-1 text-violet-700 font-bold hover:underline mt-0.5"
                  >
                    Ouvrir le lien <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dashed border-violet-200 text-xs">
            <div>
              <span className="text-slate-400 block">N° Billet</span>
              <span className="font-mono font-extrabold text-violet-900">
                {ticketNumber}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Réf. Commande</span>
              <span className="font-mono font-bold text-slate-700">
                {referenceCode}
              </span>
            </div>
          </div>
        </div>

        <div className="sm:col-span-5 flex flex-col items-center justify-center sm:border-l sm:border-dashed sm:border-violet-200 sm:pl-6">
          <div className="p-3 rounded-2xl bg-violet-50/50 border-2 border-violet-200 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt={`QR Code ${ticketNumber}`}
              className="w-44 h-44 object-contain rounded-lg"
            />
          </div>
          <p className="mt-2 flex items-center gap-1 text-[11px] font-bold text-teal-600">
            <CheckCircle2 className="w-3.5 h-3.5" />
            QR Code signé anti-fraude
          </p>
        </div>
      </div>

      <div className="no-print bg-violet-50/70 border-t border-violet-100 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => window.print()}
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white px-4 py-2.5 text-xs font-bold transition"
        >
          <Printer className="w-4 h-4" />
          Imprimer / Enregistrer en PDF
        </button>

        <button
          type="button"
          onClick={handleSaveToWhatsApp}
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white px-4 py-2.5 text-xs font-bold transition"
        >
          <Share2 className="w-4 h-4" />
          Garder ce billet sur WhatsApp
        </button>
      </div>
    </div>
  );
}
