"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  HelpCircle,
  Menu,
  Sparkles,
  Ticket,
  UserCheck,
  X,
} from "lucide-react";
import {
  FACEBOOK_PAGE_URL,
  formatMoney,
} from "@/config/constants";
import { CountdownTimer } from "./CountdownTimer";
import {
  MasterclassBookingSection,
  PublicTicketTierView,
} from "./MasterclassBookingSection";
import { PastEditionView, PastEditionsShowcase } from "./PastEditionsShowcase";
import { RevealOnScroll } from "./RevealOnScroll";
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

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const minPrice =
    mc && mc.ticketTiers.length > 0
      ? Math.min(...mc.ticketTiers.map((t) => t.priceAmount))
      : 0;

  const logoSrc = speaker?.logoUrl || "/uploads/logo-esn.jpg";

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-clip flex flex-col bg-[#f7f6fb] pb-20 sm:pb-0">
      {/* BARRE DE NAVIGATION ÉPURÉE (ZÉRO LIEN ADMIN, ZÉRO SURCHARGE) */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-purple-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt="Logo Coach Estelle"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-purple-200 shrink-0 bg-white"
            />
            <div className="min-w-0 leading-tight">
              <span className="block text-sm font-extrabold text-slate-900 truncate">
                Coach Estelle Sidonie
              </span>
              <span className="block text-[11px] font-semibold text-[#5b21b6] truncate">
                Masterclass PNL
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#programme" className="hover:text-[#4c1d95] transition">
              Programme
            </a>
            <a href="#reserver" className="hover:text-[#4c1d95] transition">
              Inscription & Paiement
            </a>
            <a href="#biographie" className="hover:text-[#4c1d95] transition">
              La Coach
            </a>
            <a
              href="#anciennes-editions"
              className="hover:text-[#4c1d95] transition"
            >
              Éditions passées
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/connexion"
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-[#f7f6fb] hover:bg-purple-50 text-[#4c1d95] px-3 py-2 text-xs font-bold transition"
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>Mon Pass</span>
            </Link>

            {mc && (
              <a
                href="#reserver"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#5b21b6] hover:bg-[#4c1d95] text-white px-4 py-2 text-xs font-bold shadow-sm transition"
              >
                S&apos;inscrire
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#f7f6fb] border border-purple-200 text-[#4c1d95]"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Tiroir Latéral Natif Style APK (Slide-Over Drawer) */}
      </header>

      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navigation"
        >
          {/* Fond sombre flouté (clic extérieur ferme le tiroir) */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity"
          />

          {/* Panneau Latéral Style Application Native */}
          <aside className="relative z-10 w-[86vw] max-w-[330px] h-full bg-[#f7f6fb] shadow-2xl rounded-l-3xl flex flex-col overflow-hidden animate-drawer-in">
            {/* En-tête APK Violet Profond */}
            <div className="bg-[#4c1d95] text-white px-5 pt-5 pb-5 relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={speaker?.avatarUrl || logoSrc}
                    alt="Coach Estelle"
                    className="w-12 h-12 rounded-2xl object-cover object-top border-2 border-white/30 shadow shrink-0 bg-white"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold truncate">
                      Coach Estelle Sidonie
                    </p>
                    <p className="text-[11px] text-purple-200 font-medium truncate">
                      Masterclass PNL • En Ligne
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Fermer le menu"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 active:scale-95 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-3.5 rounded-xl bg-white/10 border border-white/15 px-3 py-2 flex items-center gap-2 text-[11px] font-semibold text-purple-100">
                <Clock className="w-3.5 h-3.5 text-purple-200 shrink-0" />
                <span>Ce soir 20h–22h • Demain 10h–12h</span>
              </div>
            </div>

            {/* Liste d'Options Style APK avec Icônes, Sous-titres & Chevrons */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
              <p className="px-2 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                Navigation
              </p>

              {[
                {
                  href: "#programme",
                  title: "Programme & Horaires",
                  sub: "Les 4 modules PNL en direct",
                  icon: Sparkles,
                  isLink: false,
                },
                {
                  href: "#reserver",
                  title: "Inscription & Paiement",
                  sub: "Orange Money & MTN MoMo",
                  icon: CreditCard,
                  isLink: false,
                },
                {
                  href: "/connexion",
                  title: "Mon Pass & Accès Direct",
                  sub: "Retrouver mon QR & lien Zoom",
                  icon: Ticket,
                  isLink: true,
                },
                {
                  href: "#biographie",
                  title: "Coach Estelle Sidonie",
                  sub: "Parcours & expertise PNL",
                  icon: UserCheck,
                  isLink: false,
                },
                {
                  href: "#anciennes-editions",
                  title: "Anciennes Éditions",
                  sub: "Photos réelles & témoignages",
                  icon: Camera,
                  isLink: false,
                },
                {
                  href: "#faq",
                  title: "Questions fréquentes",
                  sub: "Aide & infos pratiques",
                  icon: HelpCircle,
                  isLink: false,
                },
              ].map((item) => {
                const Icon = item.icon;
                const rowClass =
                  "group flex items-center gap-3.5 rounded-2xl bg-white border border-purple-100/90 px-3.5 py-3 shadow-sm active:scale-[0.98] active:bg-purple-50 transition-all";
                const content = (
                  <>
                    <div className="w-10 h-10 rounded-xl bg-purple-100/80 text-[#4c1d95] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-slate-900 leading-tight">
                        {item.title}
                      </span>
                      <span className="block text-[11px] text-slate-500 mt-0.5 truncate">
                        {item.sub}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-purple-300 group-hover:text-[#5b21b6] shrink-0" />
                  </>
                );

                return item.isLink ? (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={rowClass}
                  >
                    {content}
                  </Link>
                ) : (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={rowClass}
                  >
                    {content}
                  </a>
                );
              })}
            </div>

            {/* Pied du Tiroir : Communauté & CTA Réserver */}
            <div className="p-4 bg-white border-t border-purple-100 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                {mc?.whatsappGroupUrl && (
                  <a
                    href={mc.whatsappGroupUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 py-2.5 px-2 text-xs font-extrabold text-emerald-800 active:scale-95 transition"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/uploads/brands/whatsapp.png"
                      alt="WhatsApp"
                      className="w-4 h-4 rounded"
                    />
                    WhatsApp
                  </a>
                )}
                <a
                  href={FACEBOOK_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 border border-blue-200 py-2.5 px-2 text-xs font-extrabold text-blue-800 active:scale-95 transition"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/uploads/brands/facebook.png"
                    alt="Facebook"
                    className="w-4 h-4 rounded-full"
                  />
                  Facebook
                </a>
              </div>

              {mc && (
                <a
                  href="#reserver"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#5b21b6] active:bg-[#4c1d95] text-white font-extrabold py-3.5 text-xs shadow-md transition"
                >
                  Réserver ma place ({formatMoney(minPrice, mc.currency)})
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1 w-full">
        {mc ? (
          <>
            {/* SECTION 1 : HERO ÉPURÉ — PROMESSE, 2 CRÉNEAUX HORAIRES & ACTION UNIQUE */}
            <section className="w-full bg-gradient-to-b from-[#ede9f8] via-[#f7f6fb] to-[#f7f6fb] border-b border-purple-100">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-7 space-y-5 animate-fade-up min-w-0">
                    {/* Plateforme Zoom & Google Meet */}
                    <div className="inline-flex items-center gap-2.5 rounded-full bg-white border border-purple-200 px-3.5 py-1.5 shadow-sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/uploads/brands/zoom.svg"
                        alt="Zoom"
                        className="h-4 w-auto object-contain"
                      />
                      <span className="h-3.5 w-px bg-purple-200" />
                      <span className="text-[11px] font-extrabold text-[#4c1d95] uppercase tracking-wide">
                        100% En Ligne • Zoom & Google Meet
                      </span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.15] tracking-tight text-slate-900">
                      Masterclass PNL 2027 :{" "}
                      <span className="font-editorial italic text-[#5b21b6]">
                        Reprogrammation Mentale, Confiance & Réussite
                      </span>
                    </h1>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      Prenez le contrôle de votre année avec{" "}
                      <strong className="text-slate-900">
                        Coach Estelle Sidonie Epse NGOM
                      </strong>
                      . Une formation pratique en direct accessible depuis votre
                      téléphone ou ordinateur.
                    </p>

                    {/* LES 2 CRÉNEAUX HORAIRES EXACTS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white border border-purple-200 p-3.5 flex items-start gap-3 shadow-sm">
                        <div className="w-9 h-9 rounded-xl bg-[#4c1d95] text-white flex items-center justify-center shrink-0">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#5b21b6]">
                            Session 1 • Aujourd&apos;hui
                          </span>
                          <p className="text-sm font-extrabold text-slate-900">
                            Vendredi 1er Janvier
                          </p>
                          <p className="text-xs font-bold text-slate-600 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3.5 h-3.5 text-[#5b21b6]" />
                            20h00 – 22h00
                          </p>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-white border border-purple-200 p-3.5 flex items-start gap-3 shadow-sm">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#4c1d95] flex items-center justify-center shrink-0">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                            Session 2 • Demain
                          </span>
                          <p className="text-sm font-extrabold text-slate-900">
                            Samedi 2 Janvier
                          </p>
                          <p className="text-xs font-bold text-slate-600 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3.5 h-3.5 text-[#5b21b6]" />
                            10h00 – 12h00
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Compte à rebours vers 20h00 */}
                    <div className="pt-1">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                        Début du direct de ce soir (20h00) dans :
                      </p>
                      <CountdownTimer targetIsoDate="2027-01-01T20:00:00+01:00" />
                    </div>

                    {/* 1 Action Principale Claire + 1 Action Secondaire */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                      <a
                        href="#reserver"
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#5b21b6] hover:bg-[#4c1d95] text-white font-extrabold px-7 py-4 text-sm sm:text-base shadow-lg shadow-purple-900/20 transition"
                      >
                        <span>
                          Réserver ma place ({formatMoney(minPrice, mc.currency)}
                          )
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </a>

                      {mc.whatsappGroupUrl && (
                        <a
                          href={mc.whatsappGroupUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white hover:bg-emerald-50 border border-emerald-500 text-emerald-800 font-bold px-5 py-3.5 text-sm transition"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/uploads/brands/whatsapp.png"
                            alt="WhatsApp"
                            className="w-5 h-5 rounded object-contain shrink-0"
                          />
                          <span>Rejoindre le Groupe WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* COLONNE DROITE HERO : PORTRAIT COACH ESTELLE PROPRE (ZÉRO DOUBLON) */}
                  {speaker && (
                    <div className="lg:col-span-5 animate-fade-up min-w-0">
                      <div className="relative rounded-3xl overflow-hidden bg-white border-2 border-purple-200/80 shadow-xl aspect-[4/4.2] max-w-md mx-auto">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={speaker.avatarUrl}
                          alt={speaker.fullName}
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2e1065]/95 via-[#2e1065]/60 to-transparent p-5 text-white">
                          <div className="flex items-center gap-1.5 text-purple-200 text-[11px] font-bold uppercase tracking-wider">
                            <BadgeCheck className="w-4 h-4 text-purple-300" />
                            Animée en direct par
                          </div>
                          <p className="text-lg font-extrabold leading-snug">
                            {speaker.fullName}
                          </p>
                          <p className="text-xs text-purple-100">
                            {speaker.title}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* CORPS ORDONNÉ EN 4 BLOCS CLAIRS SANS RÉPÉTITIONS */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
              {/* SECTION 2 : PROGRAMME & ACQUIS (COMPACT ET LISIBLE) */}
              <RevealOnScroll>
                <section id="programme" className="scroll-mt-20 space-y-6">
                  <div className="max-w-2xl">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
                      Programme des 2 sessions
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                      Ce que vous allez pratiquer en direct
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-3 min-w-0">
                      {mc.program.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl bg-white border border-purple-100 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row gap-3"
                        >
                          <span className="self-start shrink-0 rounded-lg bg-[#4c1d95] text-white px-3 py-1 text-[11px] font-bold">
                            {item.timeSlot}
                          </span>
                          <div className="min-w-0">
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

                    <div className="lg:col-span-5 rounded-2xl bg-white border border-purple-200 p-5 sm:p-6 space-y-4 shadow-sm min-w-0">
                      <h3 className="text-base font-extrabold text-[#4c1d95]">
                        Inclus dans votre inscription :
                      </h3>
                      <ul className="space-y-3">
                        {mc.benefits.map((b, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#5b21b6] shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </section>
              </RevealOnScroll>

              {/* SECTION 3 : INSCRIPTION & PAIEMENT (ZONE UNIQUE ET CONTRÔLÉE) */}
              <RevealOnScroll>
                <MasterclassBookingSection
                  masterclassId={mc.id}
                  masterclassTitle={mc.title}
                  currency={mc.currency}
                  status={mc.status}
                  remainingSeats={mc.remainingSeats}
                  totalCapacity={mc.totalCapacity}
                  confirmedSeatsCount={mc.confirmedSeatsCount}
                  ticketTiers={mc.ticketTiers}
                  depositNumbers={depositNumbers}
                />
              </RevealOnScroll>

              {/* SECTION 4 : LA COACH & ANCIENNES MASTERCLASSES */}
              <RevealOnScroll>
                {speaker && <SpeakerBioSection speaker={speaker} />}
              </RevealOnScroll>

              <RevealOnScroll>
                <PastEditionsShowcase pastMasterclasses={pastMasterclasses} />
              </RevealOnScroll>

              {/* SECTION 5 : COMMUNAUTÉ WHATSAPP & FACEBOOK (BLOC UNIQUE) */}
              <RevealOnScroll>
                <section
                  id="communaute"
                  className="scroll-mt-20 grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  {mc.whatsappGroupUrl && (
                    <div className="rounded-2xl bg-white border border-emerald-200 p-6 flex flex-col justify-between gap-4 shadow-sm">
                      <div className="flex items-start gap-3.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/uploads/brands/whatsapp.png"
                          alt="WhatsApp"
                          className="w-11 h-11 rounded-xl shrink-0 object-contain"
                        />
                        <div className="min-w-0">
                          <h3 className="text-base font-extrabold text-slate-900">
                            Groupe WhatsApp Officiel
                          </h3>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            Recevez le lien direct Zoom / Google Meet avant les
                            sessions (20h–22h et demain 10h–12h).
                          </p>
                        </div>
                      </div>
                      <a
                        href={mc.whatsappGroupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-bold py-3 text-xs sm:text-sm transition"
                      >
                        Rejoindre le Groupe WhatsApp
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  )}

                  <div className="rounded-2xl bg-white border border-blue-200 p-6 flex flex-col justify-between gap-4 shadow-sm">
                    <div className="flex items-start gap-3.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="/uploads/brands/facebook.png"
                        alt="Facebook"
                        className="w-11 h-11 rounded-full shrink-0 object-contain"
                      />
                      <div className="min-w-0">
                        <h3 className="text-base font-extrabold text-slate-900">
                          Page Facebook Officielle
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          Suivez les lives, conseils PNL et actualités de Coach
                          Estelle Sidonie NGOM.
                        </p>
                      </div>
                    </div>
                    <a
                      href={FACEBOOK_PAGE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1877F2] hover:bg-[#1565d8] text-white font-bold py-3 text-xs sm:text-sm transition"
                    >
                      Suivre sur Facebook
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </section>
              </RevealOnScroll>

              {/* FAQ CONCISE */}
              {mc.faq.length > 0 && (
                <RevealOnScroll>
                  <section
                    id="faq"
                    className="scroll-mt-20 bg-white rounded-2xl border border-purple-100 p-6 sm:p-8 shadow-sm space-y-5"
                  >
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-[#5b21b6]" />
                      <h2 className="text-xl font-extrabold text-slate-900">
                        Questions fréquentes
                      </h2>
                    </div>

                    <div className="divide-y divide-purple-100">
                      {mc.faq.map((f, idx) => (
                        <details key={idx} className="group py-3.5">
                          <summary className="cursor-pointer font-bold text-sm text-slate-900 list-none flex items-center justify-between gap-3">
                            <span>{f.question}</span>
                            <span className="text-[#5b21b6] font-black group-open:rotate-45 transition-transform">
                              +
                            </span>
                          </summary>
                          <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">
                            {f.answer}
                          </p>
                        </details>
                      ))}
                    </div>
                  </section>
                </RevealOnScroll>
              )}
            </div>
          </>
        ) : null}
      </main>

      {/* PIED DE PAGE SOBRE & PRO (ZÉRO LIEN ADMIN) */}
      <footer className="w-full bg-white border-t border-purple-100 py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt="Logo"
              className="w-8 h-8 rounded-lg object-cover border border-purple-200"
            />
            <span className="font-bold text-slate-800">
              {speaker?.fullName || "Coach Estelle Sidonie Epse NGOM"}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-blue-700 hover:underline"
            >
              Facebook
            </a>
            <Link
              href="/connexion"
              className="font-bold text-[#4c1d95] hover:underline"
            >
              Retrouver mon Pass
            </Link>
          </div>
        </div>
      </footer>

      {/* BARRE FIXE MOBILE TYPE APPLICATION NATIVE */}
      {mc && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-purple-200 px-3 py-2.5 flex items-center gap-2 shadow-lg">
          <a
            href="#reserver"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5b21b6] text-white font-bold py-3 px-3 text-xs"
          >
            Réserver ({formatMoney(minPrice, mc.currency)})
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
          {mc.whatsappGroupUrl && (
            <a
              href={mc.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-500 text-emerald-800 font-bold py-2.5 px-3 text-xs shrink-0"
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
    </div>
  );
}
