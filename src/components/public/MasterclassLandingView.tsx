"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  HelpCircle,
  Lock,
  Menu,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import {
  buildWhatsAppUrl,
  FACEBOOK_PAGE_URL,
  formatDateFr,
  formatMoney,
  formatTimeFr,
} from "@/config/constants";
import { CountdownTimer } from "./CountdownTimer";
import {
  MasterclassBookingSection,
  PublicTicketTierView,
} from "./MasterclassBookingSection";
import { PastEditionView, PastEditionsShowcase } from "./PastEditionsShowcase";
import { RevealOnScroll } from "./RevealOnScroll";
import { SeatsProgressBar } from "./SeatsProgressBar";
import { ShareForumBar } from "./ShareForumBar";
import { SpeakerBioSection, SpeakerPublicView } from "./SpeakerBioSection";

interface LandingProps {
  data: {
    speaker: (SpeakerPublicView & { logoUrl?: string | null }) | null;
    depositNumbers?: {
      orangeMoneyNumber: string;
      orangeMoneyHolder: string;
      mtnMomoNumber: string;
      mtnMomoHolder: string;
    };
    activeMasterclass: {
      id: string;
      slug: string;
      title: string;
      subtitle: string;
      category: string;
      description: string;
      status: string;
      format: string;
      startDate: Date | string;
      endDate?: Date | string | null;
      venueName: string;
      venueAddress: string;
      city: string;
      country: string;
      googleMapsUrl?: string | null;
      meetingPlatform?: string | null;
      onlineMeetingUrl?: string | null;
      whatsappGroupUrl?: string | null;
      showWhatsappPublicly?: boolean;
      coverImageUrl: string;
      currency: string;
      totalCapacity: number;
      confirmedSeatsCount: number;
      remainingSeats: number;
      program: Array<{ timeSlot: string; moduleTitle: string; details: string }>;
      benefits: string[];
      faq: Array<{ question: string; answer: string }>;
      ticketTiers: PublicTicketTierView[];
    } | null;
    pastMasterclasses: PastEditionView[];
  };
}

export function MasterclassLandingView({ data }: LandingProps) {
  const { speaker, activeMasterclass: mc, pastMasterclasses, depositNumbers } =
    data;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedNum, setCopiedNum] = useState<string | null>(null);

  const minPrice =
    mc && mc.ticketTiers.length > 0
      ? Math.min(...mc.ticketTiers.map((t) => t.priceAmount))
      : 0;

  const isOnline = mc?.format === "ONLINE" || mc?.format === "HYBRID";
  const logoSrc = speaker?.logoUrl || "/uploads/logo-esn.jpg";

  const handleCopyNumber = async (rawNumber: string, tag: string) => {
    try {
      await navigator.clipboard.writeText(rawNumber.replace(/\s+/g, ""));
      setCopiedNum(tag);
      setTimeout(() => setCopiedNum(null), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8ff] pb-20 sm:pb-0">
      {/* BANDEAU SUPÉRIEUR D'ANNONCE & URGENCE */}
      {mc && (
        <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 text-white py-2 px-4 text-center">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] sm:text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 font-extrabold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
              Direct 1er Janvier 2027
            </span>
            <span>
              100% En Ligne sur <strong>Zoom & Google Meet</strong> • Plus que{" "}
              <strong className="underline decoration-fuchsia-200">
                {mc.remainingSeats} places
              </strong>
            </span>
            <a
              href="#reserver"
              className="hidden sm:inline-flex items-center gap-1 font-extrabold underline underline-offset-2 hover:text-fuchsia-100 transition"
            >
              Réserver maintenant →
            </a>
          </div>
        </div>
      )}

      {/* MENU DE NAVIGATION PRO & ÉPURÉ */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-violet-100/90 shadow-sm shadow-violet-100/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Logo + Nom Court Non-Tronqué */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt="Logo Coach Estelle"
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl object-cover border border-violet-200 shadow-sm group-hover:scale-105 transition-transform duration-200 bg-white"
            />
            <div className="leading-tight">
              <span className="block text-sm font-extrabold text-slate-900 tracking-tight">
                Coach Estelle Sidonie
              </span>
              <span className="block text-[11px] font-bold text-violet-600">
                Coaching PNL & Transformation
              </span>
            </div>
          </Link>

          {/* Navigation Pilule Centrale (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 bg-violet-50/80 border border-violet-100 rounded-full px-2 py-1.5">
            {[
              { href: "#comment-participer", label: "Comment payer" },
              { href: "#details", label: "Programme" },
              { href: "#biographie", label: "La Coach" },
              { href: "#anciennes-editions", label: "Anciennes Éditions" },
              { href: "#faq", label: "FAQ" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold text-slate-600 hover:text-violet-700 hover:bg-white hover:shadow-sm transition-all duration-200"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Actions Droite : Facebook + Connexion + CTA Réserver */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              title="Page Facebook officielle de Coach Estelle"
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-violet-100 hover:border-blue-300 hover:scale-105 shadow-sm transition"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/uploads/brands/facebook.png"
                alt="Facebook"
                className="w-5 h-5 object-contain rounded-full"
              />
            </a>

            <Link
              href="/connexion"
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-white hover:bg-violet-50 hover:border-violet-300 text-violet-700 px-3.5 py-2 text-xs font-bold shadow-sm transition-all duration-200"
            >
              <UserCheck className="w-3.5 h-3.5 text-fuchsia-500" />
              <span>Connexion</span>
            </Link>

            {mc && (
              <a
                href="#reserver"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white px-5 py-2.5 text-xs font-extrabold shadow-md shadow-violet-500/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ring-1 ring-white/20"
              >
                Réserver
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Ouvrir le menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 transition"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Tiroir Mobile Pro */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out bg-white border-t border-violet-100 ${
            mobileMenuOpen ? "max-h-[420px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-4 py-4 space-y-1.5">
            {[
              { href: "#comment-participer", label: "Comment payer & accéder" },
              { href: "#details", label: "Programme PNL du 1er Janvier" },
              { href: "#reserver", label: "Tarifs & Dépôt Orange / MTN" },
              { href: "#biographie", label: "À propos de Coach Estelle" },
              { href: "#anciennes-editions", label: "Anciennes Masterclasses" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-violet-50 hover:text-violet-700 transition"
              >
                {item.label}
              </a>
            ))}

            <div className="pt-3 mt-2 border-t border-violet-100 grid grid-cols-2 gap-2.5">
              <a
                href={FACEBOOK_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 py-2.5 text-xs font-extrabold text-blue-700"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/uploads/brands/facebook.png"
                  alt="Facebook"
                  className="w-4 h-4 rounded-full"
                />
                Page Facebook
              </a>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-100 text-violet-800 py-2.5 text-xs font-extrabold"
              >
                <Lock className="w-3.5 h-3.5" />
                Espace Coach
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {mc ? (
          <>
            {/* HERO EDITORIAL HAUTE CONVERSION */}
            <section className="relative overflow-hidden bg-gradient-to-b from-violet-100/80 via-[#faf8ff] to-[#faf8ff] border-b border-violet-100">
              {/* Halos flottants animés */}
              <div className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-violet-300/30 blur-3xl animate-float-slow" />
              <div className="pointer-events-none absolute top-40 -left-24 w-[360px] h-[360px] rounded-full bg-fuchsia-200/35 blur-3xl animate-float-delayed" />

              <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12 sm:py-14 lg:py-18">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                  {/* COLONNE GAUCHE : PROMESSE + COACH + COMPTE À REBOURS + TRIGGERS */}
                  <div className="lg:col-span-7 space-y-6 animate-fade-up">
                    {/* Badge Plateforme avec VRAI logo Zoom */}
                    <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full bg-white border border-violet-200/90 px-4 py-1.5 shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/uploads/brands/zoom.svg"
                        alt="Zoom"
                        className="h-4 w-auto object-contain"
                      />
                      <span className="h-3.5 w-px bg-violet-200" />
                      <span className="text-[11px] sm:text-xs font-extrabold text-violet-700 tracking-wide uppercase">
                        100% En Ligne • Zoom & Google Meet
                      </span>
                    </div>

                    <div className="space-y-3">
                      <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.12] tracking-tight text-slate-900">
                        Masterclass PNL Spéciale 2027 :{" "}
                        <span className="font-editorial italic bg-gradient-to-r from-violet-700 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent">
                          Reprogrammation Mentale, Confiance & Réussite
                        </span>
                      </h1>
                      <p className="text-slate-600 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl">
                        {mc.subtitle}
                      </p>
                    </div>

                    {/* Carte Identité Coach Vérifiée */}
                    {speaker && (
                      <div className="flex flex-wrap items-center gap-3.5 rounded-2xl bg-white/95 border border-violet-200/80 p-3 shadow-sm hover:shadow-md transition-shadow max-w-xl">
                        <a href="#biographie" className="shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={speaker.avatarUrl}
                            alt={speaker.fullName}
                            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover object-top border-2 border-violet-300 shadow-sm"
                          />
                        </a>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-fuchsia-600">
                              Votre Coach en Direct
                            </span>
                            <BadgeCheck className="w-4 h-4 text-violet-600 shrink-0" />
                          </div>
                          <a
                            href="#biographie"
                            className="block text-sm sm:text-base font-extrabold text-slate-900 hover:text-violet-700 transition truncate"
                          >
                            {speaker.fullName}
                          </a>
                          <p className="text-xs text-slate-500 font-medium truncate">
                            Coach Certifiée en PNL • +500 personnes accompagnées
                          </p>
                        </div>
                        <a
                          href={FACEBOOK_PAGE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 text-xs font-bold transition shrink-0"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/uploads/brands/facebook.png"
                            alt="Facebook"
                            className="w-4 h-4 rounded-full"
                          />
                          Suivre
                        </a>
                      </div>
                    )}

                    {/* Compte à rebours */}
                    <div>
                      <p className="text-[11px] uppercase tracking-widest text-violet-600 font-extrabold mb-2.5 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-fuchsia-500" />
                        La session démarre dans :
                      </p>
                      <CountdownTimer
                        targetIsoDate={new Date(mc.startDate).toISOString()}
                      />
                    </div>

                    {/* DOUBLE TRIGGER DE CONVERSION PRO (PAYER + GROUPE WHATSAPP) */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                      <a
                        href="#reserver"
                        className="btn-shimmer inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white font-extrabold px-7 py-4 text-sm sm:text-base shadow-xl shadow-violet-500/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 ring-1 ring-white/25"
                      >
                        <span>
                          Réserver ma place ({formatMoney(minPrice, mc.currency)}
                          )
                        </span>
                        <ArrowRight className="w-5 h-5" />
                      </a>

                      {mc.whatsappGroupUrl && mc.showWhatsappPublicly && (
                        <a
                          href={mc.whatsappGroupUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-white hover:bg-emerald-50 border-2 border-emerald-500/80 text-emerald-700 font-extrabold px-5 py-3.5 text-sm shadow-md shadow-emerald-500/10 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/uploads/brands/whatsapp.png"
                            alt="WhatsApp"
                            className="w-6 h-6 rounded-md object-contain shrink-0"
                          />
                          <span>Rejoindre le Groupe WhatsApp</span>
                        </a>
                      )}
                    </div>

                    {/* Bandeau Réassurance Paiement avec VRAIS LOGOS */}
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500 font-semibold">
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <ShieldCheck className="w-4 h-4 text-violet-600" />
                        Paiement accepté :
                      </span>
                      <div className="inline-flex items-center gap-2">
                        <span className="inline-flex items-center bg-black rounded-lg px-2 py-1 shadow-sm">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/uploads/brands/orange-money.png"
                            alt="Orange Money"
                            className="h-4 w-auto object-contain"
                          />
                        </span>
                        <span className="inline-flex items-center bg-[#ffcc00] rounded-lg px-1.5 py-0.5 shadow-sm">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/uploads/brands/mtn-momo.png"
                            alt="MTN Mobile Money"
                            className="h-5 w-auto object-contain"
                          />
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        • Pass QR instantané
                      </span>
                    </div>
                  </div>

                  {/* COLONNE DROITE : CARTE SYNTHÈSE + DÉPÔT RAPIDE 1-CLIC */}
                  <div className="lg:col-span-5 animate-fade-up">
                    <div className="rounded-3xl bg-white border border-violet-200/90 p-5 sm:p-7 space-y-5 shadow-2xl shadow-violet-200/60">
                      <div className="flex items-center justify-between border-b border-violet-100 pb-4">
                        <div>
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-fuchsia-600">
                            Fiche Officielle
                          </span>
                          <h2 className="text-base font-black text-slate-900">
                            Tout savoir en un coup d&apos;œil
                          </h2>
                        </div>
                        <span className="rounded-full bg-violet-100 text-violet-700 px-3 py-1 text-xs font-extrabold">
                          {formatMoney(minPrice, mc.currency)}
                        </span>
                      </div>

                      {/* Date & Heure */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                          <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                            Date & Horaire
                          </p>
                          <p className="text-sm sm:text-base font-extrabold text-slate-900 capitalize">
                            {formatDateFr(mc.startDate)}
                          </p>
                          <p className="text-xs text-violet-600 font-bold mt-0.5">
                            Direct de {formatTimeFr(mc.startDate)}
                            {mc.endDate ? ` à ${formatTimeFr(mc.endDate)}` : ""}
                          </p>
                        </div>
                      </div>

                      {/* Lieu En Ligne + Vrai Logo Zoom */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 p-1.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/uploads/brands/zoom.svg"
                            alt="Zoom"
                            className="w-full h-auto object-contain"
                          />
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                            Où aura lieu la Masterclass ?
                          </p>
                          <p className="text-sm font-extrabold text-slate-900">
                            {mc.venueName}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                            Lien de la salle envoyé dans le Groupe WhatsApp
                            Officiel dès votre inscription.
                          </p>
                        </div>
                      </div>

                      {/* Boîte Numéros de Dépôt avec Logos Officiels & Bouton Copier */}
                      {depositNumbers && (
                        <div className="rounded-2xl bg-violet-50/80 border border-violet-200/80 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-violet-800">
                              Numéros de Dépôt Officiels
                            </span>
                            <span className="text-[10px] font-bold text-slate-500">
                              1 clic pour copier
                            </span>
                          </div>

                          {/* Orange Money Row */}
                          <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-violet-100 p-2.5 shadow-sm">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="bg-black rounded-lg px-2 py-1.5 shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src="/uploads/brands/orange-money.png"
                                  alt="Orange Money"
                                  className="h-4 w-auto object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-mono text-xs sm:text-sm font-black text-slate-900 truncate">
                                  {depositNumbers.orangeMoneyNumber}
                                </p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  {depositNumbers.orangeMoneyHolder}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyNumber(
                                  depositNumbers.orangeMoneyNumber,
                                  "OM"
                                )
                              }
                              className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 px-2.5 py-1.5 text-[11px] font-extrabold transition"
                            >
                              {copiedNum === "OM" ? (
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

                          {/* MTN Mobile Money Row */}
                          <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-violet-100 p-2.5 shadow-sm">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="bg-[#ffcc00] rounded-lg px-1.5 py-1 shrink-0">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src="/uploads/brands/mtn-momo.png"
                                  alt="MTN Mobile Money"
                                  className="h-5 w-auto object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-mono text-xs sm:text-sm font-black text-slate-900 truncate">
                                  {depositNumbers.mtnMomoNumber}
                                </p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  {depositNumbers.mtnMomoHolder}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyNumber(
                                  depositNumbers.mtnMomoNumber,
                                  "MTN"
                                )
                              }
                              className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-700 px-2.5 py-1.5 text-[11px] font-extrabold transition"
                            >
                              {copiedNum === "MTN" ? (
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
                      )}

                      <SeatsProgressBar
                        totalCapacity={mc.totalCapacity}
                        confirmedSeatsCount={mc.confirmedSeatsCount}
                      />

                      <a
                        href="#reserver"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold py-3.5 text-sm shadow-md shadow-violet-500/20 hover:-translate-y-0.5 transition-all"
                      >
                        Valider mon inscription en 30 sec
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* CORPS STRUCTURÉ AVEC ANIMATIONS AU SCROLL */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-16 sm:space-y-20">
              {/* PARCOURS EN 3 ÉTAPES CLAIRES POUR DÉCLENCHER L'ACTION */}
              <RevealOnScroll>
                <section id="comment-participer" className="scroll-mt-24 space-y-8">
                  <div className="text-center max-w-2xl mx-auto space-y-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 text-violet-700 px-4 py-1 text-xs font-extrabold uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-fuchsia-500" />{" "}
                      Simple, Rapide & Sécurisé
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                      Comment obtenir votre accès en 3 étapes
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="group bg-white rounded-3xl border border-violet-100 p-6 shadow-sm hover:shadow-xl hover:shadow-violet-100/70 hover:-translate-y-1 transition-all duration-300 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white font-black flex items-center justify-center shadow-md shadow-violet-200">
                          1
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="bg-black rounded-md px-1.5 py-1">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src="/uploads/brands/orange-money.png"
                              alt="Orange Money"
                              className="h-3.5 w-auto"
                            />
                          </span>
                          <span className="bg-[#ffcc00] rounded-md px-1 py-0.5">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src="/uploads/brands/mtn-momo.png"
                              alt="MTN"
                              className="h-4 w-auto"
                            />
                          </span>
                        </div>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Choisissez votre formule & déposez
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Sélectionnez votre Pass ci-dessous et réglez par{" "}
                        <strong>Orange Money</strong> ou{" "}
                        <strong>MTN Mobile Money</strong> en quelques secondes.
                      </p>
                    </div>

                    <div className="group bg-white rounded-3xl border border-violet-100 p-6 shadow-sm hover:shadow-xl hover:shadow-violet-100/70 hover:-translate-y-1 transition-all duration-300 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white font-black flex items-center justify-center shadow-md shadow-emerald-200">
                          2
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/uploads/brands/whatsapp.png"
                          alt="WhatsApp"
                          className="w-8 h-8 rounded-lg object-contain"
                        />
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Recevez votre Pass & Groupe WhatsApp
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Dès votre référence validée, votre{" "}
                        <strong>Pass QR Officiel</strong> est émis et vous
                        intégrez immédiatement le{" "}
                        <strong>Groupe WhatsApp privé</strong> de Coach Estelle.
                      </p>
                    </div>

                    <div className="group bg-white rounded-3xl border border-violet-100 p-6 shadow-sm hover:shadow-xl hover:shadow-violet-100/70 hover:-translate-y-1 transition-all duration-300 space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white font-black flex items-center justify-center shadow-md shadow-blue-200">
                          3
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/uploads/brands/zoom.svg"
                          alt="Zoom"
                          className="h-5 w-auto object-contain"
                        />
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        Connectez-vous au Direct le 1er Janvier
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Cliquez sur le lien <strong>Zoom / Google Meet</strong>{" "}
                        partagé dans le groupe et vivez la session interactive
                        depuis votre smartphone ou PC.
                      </p>
                    </div>
                  </div>
                </section>
              </RevealOnScroll>

              {/* PROGRAMME & BÉNÉFICES */}
              <RevealOnScroll>
                <section
                  id="details"
                  className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                >
                  <div className="lg:col-span-7 bg-white rounded-3xl border border-violet-100 p-6 sm:p-8 shadow-sm space-y-6">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
                        Déroulé PNL du 1er Janvier 2027
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                        Un programme conçu pour déclencher des résultats réels
                      </h2>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {mc.description}
                      </p>
                    </div>

                    {mc.program.length > 0 && (
                      <div className="space-y-3.5">
                        {mc.program.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex flex-col sm:flex-row gap-3 sm:gap-4 rounded-2xl bg-violet-50/50 hover:bg-violet-50 border border-violet-100 p-4 transition-colors"
                          >
                            <span className="inline-block self-start shrink-0 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white px-3 py-1.5 text-xs font-extrabold shadow-sm">
                              {item.timeSlot}
                            </span>
                            <div>
                              <h3 className="text-sm font-extrabold text-slate-900">
                                {item.moduleTitle}
                              </h3>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                                {item.details}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50 rounded-3xl border-2 border-violet-200/80 p-6 sm:p-8 space-y-6 shadow-lg shadow-violet-100/50">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-600">
                        Vos Acquis Garantis
                      </span>
                      <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                        Ce avec quoi vous repartez dès le 1er Janvier :
                      </h3>
                    </div>

                    <ul className="space-y-3.5">
                      {mc.benefits.map((b, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-sm text-slate-700"
                        >
                          <CheckCircle2 className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
                          <span className="font-medium leading-snug">{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-2 space-y-3">
                      <a
                        href="#reserver"
                        className="btn-shimmer w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white font-extrabold py-4 px-5 text-sm shadow-lg shadow-violet-500/25 hover:-translate-y-0.5 transition-all"
                      >
                        Je bloque ma place maintenant
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </section>
              </RevealOnScroll>

              {/* TUNNEL DE PAIEMENT ORANGE MONEY & MTN MOMO */}
              <RevealOnScroll>
                <MasterclassBookingSection
                  masterclassId={mc.id}
                  masterclassTitle={mc.title}
                  currency={mc.currency}
                  status={mc.status}
                  remainingSeats={mc.remainingSeats}
                  ticketTiers={mc.ticketTiers}
                  depositNumbers={depositNumbers}
                />
              </RevealOnScroll>

              {/* BLOC TRIGGER COMMUNAUTÉ : GROUPE WHATSAPP + PAGE FACEBOOK */}
              <RevealOnScroll>
                <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {mc.whatsappGroupUrl && (
                    <div className="rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 border-2 border-emerald-200 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-md shadow-emerald-100/60 hover:-translate-y-1 transition-all duration-300">
                      <div className="flex items-start gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/uploads/brands/whatsapp.png"
                          alt="WhatsApp"
                          className="w-12 h-12 rounded-2xl shadow-sm shrink-0 object-contain"
                        />
                        <div className="space-y-1">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                            Communauté Officielle
                          </span>
                          <h3 className="text-lg font-extrabold text-slate-900">
                            Rejoignez le Groupe WhatsApp de la Masterclass
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            Recevez les rappels avant le direct du 1er Janvier,
                            le lien Zoom / Google Meet et échangez directement
                            avec Coach Estelle.
                          </p>
                        </div>
                      </div>
                      <a
                        href={mc.whatsappGroupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold py-3.5 px-5 text-sm shadow-lg shadow-emerald-500/25 transition-all"
                      >
                        Intégrer le Groupe WhatsApp maintenant
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  )}

                  <div className="rounded-3xl bg-gradient-to-br from-blue-50 via-white to-indigo-50 border-2 border-blue-200 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-md shadow-blue-100/60 hover:-translate-y-1 transition-all duration-300">
                    <div className="flex items-start gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/uploads/brands/facebook.png"
                        alt="Facebook"
                        className="w-12 h-12 rounded-full shadow-sm shrink-0 object-contain"
                      />
                      <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-700">
                          Page Officielle Facebook
                        </span>
                        <h3 className="text-lg font-extrabold text-slate-900">
                          Suivez Coach Estelle Sidonie NGOM sur Facebook
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          Découvrez ses lives PNL, conseils quotidiens de
                          reprogrammation mentale, témoignages et actualités des
                          prochaines masterclasses.
                        </p>
                      </div>
                    </div>
                    <a
                      href={FACEBOOK_PAGE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1877F2] hover:bg-[#1565d8] text-white font-extrabold py-3.5 px-5 text-sm shadow-lg shadow-blue-500/25 transition-all"
                    >
                      Visiter la page Facebook officielle
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </section>
              </RevealOnScroll>

              {/* BIOGRAPHIE */}
              <RevealOnScroll>
                {speaker && <SpeakerBioSection speaker={speaker} />}
              </RevealOnScroll>

              {/* ANCIENNES MASTERCLASSES */}
              <RevealOnScroll>
                <PastEditionsShowcase pastMasterclasses={pastMasterclasses} />
              </RevealOnScroll>

              {/* BARRE DE PARTAGE FORUMS */}
              <RevealOnScroll>
                <ShareForumBar
                  masterclassId={mc.id}
                  slug={mc.slug}
                  title={mc.title}
                  dateFormatted={formatDateFr(mc.startDate)}
                  city={
                    isOnline
                      ? `100% En Ligne (${
                          mc.meetingPlatform || "Zoom & Google Meet"
                        })`
                      : `${mc.venueName}, ${mc.city}`
                  }
                  startingPriceFormatted={formatMoney(minPrice, mc.currency)}
                />
              </RevealOnScroll>

              {/* FAQ */}
              {mc.faq.length > 0 && (
                <RevealOnScroll>
                  <section
                    id="faq"
                    className="scroll-mt-24 bg-white rounded-3xl border border-violet-100 p-6 sm:p-10 shadow-sm"
                  >
                    <div className="max-w-3xl mx-auto space-y-6">
                      <div className="text-center">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-600">
                          <HelpCircle className="w-4 h-4 text-fuchsia-500" />{" "}
                          Questions fréquentes
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                          Tout savoir avant de réserver
                        </h2>
                      </div>

                      <div className="space-y-3">
                        {mc.faq.map((f, idx) => (
                          <details
                            key={idx}
                            className="group rounded-2xl border border-violet-100 bg-violet-50/35 hover:bg-violet-50/70 px-5 py-4 transition-colors"
                          >
                            <summary className="cursor-pointer font-bold text-sm sm:text-base text-slate-900 list-none flex items-center justify-between gap-3">
                              <span>{f.question}</span>
                              <span className="w-7 h-7 rounded-full bg-white border border-violet-200 text-violet-600 font-black flex items-center justify-center shrink-0 group-open:rotate-45 transition-transform">
                                +
                              </span>
                            </summary>
                            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                              {f.answer}
                            </p>
                          </details>
                        ))}
                      </div>
                    </div>
                  </section>
                </RevealOnScroll>
              )}
            </div>
          </>
        ) : (
          <div className="max-w-5xl mx-auto px-4 py-16 space-y-12">
            <div className="bg-white rounded-3xl border border-violet-100 p-10 text-center">
              <h1 className="text-2xl font-extrabold text-slate-900">
                La prochaine Masterclass sera annoncée très bientôt !
              </h1>
            </div>
            {speaker && <SpeakerBioSection speaker={speaker} />}
            <PastEditionsShowcase pastMasterclasses={pastMasterclasses} />
          </div>
        )}
      </main>

      {/* PIED DE PAGE CLAIR & STRUCTURÉ */}
      <footer className="bg-white border-t border-violet-100 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-xs">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt="Logo"
              className="w-10 h-10 rounded-xl object-cover border border-violet-200"
            />
            <div>
              <p className="font-extrabold text-slate-900">
                {speaker?.fullName || "Coach Estelle Sidonie Epse NGOM"}
              </p>
              <p className="text-slate-500">
                {speaker?.emailContact || "estellesidonie111@gmail.com"} •{" "}
                {speaker?.whatsappNumber || "+237 6 88 40 15 01"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-blue-700 hover:underline"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/uploads/brands/facebook.png"
                alt="Facebook"
                className="w-4 h-4 rounded-full"
              />
              Facebook Officiel
            </a>
            <Link
              href="/connexion"
              className="text-violet-700 hover:text-violet-900 font-bold transition"
            >
              Retrouver mon Pass
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-slate-500 hover:text-violet-700 font-bold transition"
            >
              <Lock className="w-3.5 h-3.5" /> Espace Coach
            </Link>
          </div>
        </div>
      </footer>

      {/* BARRE MOBILE STICKY PRO */}
      {mc && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-violet-200 px-3 py-2.5 flex items-center gap-2.5 shadow-[0_-8px_30px_rgba(124,58,237,0.12)]">
          <a
            href="#reserver"
            className="btn-shimmer flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-extrabold py-3 px-4 text-xs shadow-md shadow-violet-500/25"
          >
            Réserver ({formatMoney(minPrice, mc.currency)})
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          {mc.whatsappGroupUrl && (
            <a
              href={mc.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-400 text-emerald-700 font-extrabold py-2.5 px-3 text-xs"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/uploads/brands/whatsapp.png"
                alt="WhatsApp"
                className="w-5 h-5 rounded"
              />
              Groupe
            </a>
          )}
        </div>
      )}

      {/* Bouton flottant WhatsApp Desktop avec VRAI logo */}
      {speaker?.whatsappNumber && (
        <a
          href={buildWhatsAppUrl(
            speaker.whatsappNumber,
            `Bonjour Coach Estelle, j'ai vu votre Masterclass PNL du 1er Janvier 2027 et j'aimerais un renseignement.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contacter Coach Estelle sur WhatsApp"
          className="hidden sm:inline-flex fixed bottom-5 right-5 z-40 items-center gap-2.5 rounded-full bg-white hover:bg-emerald-50 border-2 border-[#25D366] text-slate-900 font-extrabold pl-2.5 pr-4 py-2 text-xs shadow-xl shadow-emerald-500/20 hover:-translate-y-0.5 transition-all"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/uploads/brands/whatsapp.png"
            alt="WhatsApp"
            className="w-7 h-7 rounded-full object-contain"
          />
          <span>Écrire à Coach Estelle</span>
        </a>
      )}
    </div>
  );
}
