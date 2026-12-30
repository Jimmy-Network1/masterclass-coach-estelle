"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  HelpCircle,
  Lock,
  MapPin,
  Menu,
  MessageCircle,
  Smartphone,
  Sparkles,
  UserCheck,
  Video,
  X,
} from "lucide-react";
import {
  buildWhatsAppUrl,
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

  const minPrice =
    mc && mc.ticketTiers.length > 0
      ? Math.min(...mc.ticketTiers.map((t) => t.priceAmount))
      : 0;

  const isOnline = mc?.format === "ONLINE" || mc?.format === "HYBRID";
  const logoSrc = speaker?.logoUrl || "/uploads/logo-esn.jpg";

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8ff] pb-16 sm:pb-0">
      {/* BARRE DE NAVIGATION CLAIRE VIOLET LÉGER */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-violet-100 shadow-sm shadow-violet-100/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-18 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt={speaker?.fullName || "Logo Coach Estelle"}
              className="w-11 h-11 rounded-2xl object-cover border-2 border-violet-200 shadow-sm shrink-0 bg-violet-50"
            />
            <div className="min-w-0">
              <span className="block text-xs sm:text-sm font-black text-slate-800 truncate">
                {speaker?.fullName || "Coach Estelle Sidonie NGOM"}
              </span>
              <span className="block text-[10px] sm:text-[11px] text-violet-600 font-bold truncate">
                {speaker?.title || "Coaching PNL & Transformation"}
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-slate-600">
            {mc && (
              <>
                <a href="#details" className="hover:text-violet-600 transition">
                  Programme
                </a>
                <a
                  href="#reserver"
                  className="hover:text-violet-600 transition"
                >
                  Dépôt & Tarifs
                </a>
              </>
            )}
            {speaker && (
              <a
                href="#biographie"
                className="hover:text-violet-600 transition"
              >
                La Coach
              </a>
            )}
            {pastMasterclasses.length > 0 && (
              <a
                href="#anciennes-editions"
                className="hover:text-violet-600 transition"
              >
                Anciennes Éditions
              </a>
            )}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/connexion"
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 hover:border-violet-400 bg-violet-50/60 hover:bg-violet-100/70 text-violet-700 px-3 py-2 text-xs font-extrabold transition"
            >
              <UserCheck className="w-3.5 h-3.5 text-fuchsia-500" />
              <span>Connexion</span>
            </Link>

            {mc && (
              <a
                href="#reserver"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white px-4 py-2 text-xs font-extrabold transition shadow-md shadow-violet-200"
              >
                S&apos;inscrire
                <ArrowRight className="w-3.5 h-3.5 text-fuchsia-100" />
              </a>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-violet-50 text-violet-700 border border-violet-200"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Menu Mobile */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-violet-100 px-4 py-4 space-y-2.5 shadow-lg">
            {mc && (
              <>
                <a
                  href="#details"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-violet-50"
                >
                  Programme & Accès Google Meet / Zoom
                </a>
                <a
                  href="#reserver"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-violet-50"
                >
                  Tarifs & Numéros de Dépôt Orange / MTN
                </a>
              </>
            )}
            {speaker && (
              <a
                href="#biographie"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-violet-50"
              >
                Biographie de {speaker.fullName}
              </a>
            )}
            {pastMasterclasses.length > 0 && (
              <a
                href="#anciennes-editions"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-violet-50"
              >
                Anciennes Masterclasses
              </a>
            )}
            <div className="pt-2 border-t border-violet-100 grid grid-cols-2 gap-2">
              <Link
                href="/connexion"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 py-2.5 text-xs font-extrabold text-violet-700"
              >
                <UserCheck className="w-4 h-4 text-fuchsia-500" />
                Connexion
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-2.5 text-xs font-extrabold text-white"
              >
                <Lock className="w-3.5 h-3.5" />
                Espace Coach
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {mc ? (
          <>
            {/* HERO LUMINEUX : VIOLET LÉGER & ROSE ORCHIDÉE (ZÉRO NOIR / ZÉRO MARRON) */}
            <section className="relative bg-gradient-to-br from-violet-100/90 via-purple-50/70 to-pink-100/80 border-b border-violet-200/70 overflow-hidden">
              {/* Halos décoratifs doux */}
              <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-violet-300/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-pink-300/30 blur-3xl" />

              <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                  <div className="lg:col-span-7 space-y-5 sm:space-y-6">
                    <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white/90 border border-violet-200 px-4 py-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-violet-700 shadow-sm">
                      {isOnline ? (
                        <Video className="w-3.5 h-3.5 text-fuchsia-500" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-fuchsia-500" />
                      )}
                      {mc.category} •{" "}
                      {isOnline
                        ? `100% EN LIGNE (${
                            mc.meetingPlatform || "Google Meet / Zoom"
                          })`
                        : "Inscriptions Ouvertes"}
                    </div>

                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight text-slate-800">
                      {mc.title}
                    </h1>

                    <p className="text-slate-600 text-sm sm:text-lg leading-relaxed max-w-2xl">
                      {mc.subtitle}
                    </p>

                    {/* Médaillon Visuel de la Coach directement visible dès le haut de page */}
                    {speaker && (
                      <a
                        href="#biographie"
                        className="inline-flex items-center gap-3.5 rounded-2xl bg-white/90 hover:bg-white border border-violet-200/90 p-2.5 pr-5 shadow-sm shadow-violet-200/50 transition max-w-full"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={speaker.avatarUrl}
                          alt={speaker.fullName}
                          className="w-14 h-14 rounded-xl object-cover object-top border-2 border-violet-300 shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="block text-[10px] font-extrabold uppercase tracking-wider text-fuchsia-600">
                            Animée en direct par votre Coach
                          </span>
                          <span className="block text-sm font-black text-slate-800 truncate">
                            {speaker.fullName}
                          </span>
                          <span className="block text-xs text-violet-600 font-semibold truncate">
                            {speaker.title}
                          </span>
                        </div>
                      </a>
                    )}

                    <div className="pt-1">
                      <p className="text-[11px] uppercase tracking-widest text-violet-600 font-extrabold mb-2">
                        Début du direct dans :
                      </p>
                      <CountdownTimer
                        targetIsoDate={new Date(mc.startDate).toISOString()}
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
                      <a
                        href="#reserver"
                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white font-extrabold px-6 py-4 text-sm sm:text-base shadow-xl shadow-violet-300/60 transition"
                      >
                        Réserver ma place ({formatMoney(minPrice, mc.currency)})
                        <ArrowRight className="w-5 h-5" />
                      </a>

                      {mc.whatsappGroupUrl && mc.showWhatsappPublicly && (
                        <a
                          href={mc.whatsappGroupUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-teal-500 hover:bg-teal-600 text-white font-extrabold px-5 py-4 text-sm transition shadow-lg shadow-teal-200/70"
                        >
                          <MessageCircle className="w-4 h-4" />
                          Rejoindre le Groupe WhatsApp
                        </a>
                      )}
                    </div>
                  </div>

                  {/* CARTE BLANCHE NACRÉE : QUAND / OÙ / DÉPÔT ORANGE & MTN */}
                  <div className="lg:col-span-5">
                    <div className="rounded-3xl bg-white/95 backdrop-blur-xl border-2 border-violet-200/80 p-5 sm:p-7 space-y-4 sm:space-y-5 shadow-2xl shadow-violet-200/50">
                      <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-violet-700 border-b border-violet-100 pb-3">
                        Informations Essentielles & Accès
                      </h2>

                      {/* QUAND */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                          <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                            Quand aura lieu la Masterclass ?
                          </p>
                          <p className="text-sm sm:text-base font-extrabold text-slate-800 capitalize">
                            {formatDateFr(mc.startDate)}
                          </p>
                          <p className="text-xs text-violet-600 font-semibold flex items-center gap-1 mt-0.5">
                            <Clock className="w-3.5 h-3.5 text-fuchsia-500" />
                            Direct dès {formatTimeFr(mc.startDate)}
                            {mc.endDate
                              ? ` jusqu'à ${formatTimeFr(mc.endDate)}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      {/* OÙ */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-fuchsia-100 text-fuchsia-600 flex items-center justify-center shrink-0">
                          {isOnline ? (
                            <Video className="w-5 h-5" />
                          ) : (
                            <MapPin className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                            Où & Comment participer ?
                          </p>
                          <p className="text-sm sm:text-base font-extrabold text-slate-800">
                            {mc.venueName}
                          </p>
                          <p className="text-xs text-slate-500 leading-relaxed">
                            {mc.venueAddress}
                          </p>
                          {!isOnline && mc.googleMapsUrl && (
                            <a
                              href={mc.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 hover:underline mt-1"
                            >
                              Voir Google Maps{" "}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* SOMME À DÉBOURSER & NUMÉROS DE DÉPÔT */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                            Somme à débourser & Numéros de dépôt
                          </p>
                          <p className="text-xl sm:text-2xl font-black bg-gradient-to-r from-violet-700 to-fuchsia-600 bg-clip-text text-transparent">
                            {formatMoney(minPrice, mc.currency)}
                          </p>
                          {depositNumbers && (
                            <div className="mt-2 rounded-2xl bg-violet-50/90 border border-violet-200/80 p-3 space-y-1.5 text-xs">
                              <p className="flex flex-wrap items-center justify-between gap-1">
                                <span className="text-violet-700 font-bold">
                                  Orange Money :
                                </span>
                                <span className="font-mono font-extrabold text-slate-800">
                                  {depositNumbers.orangeMoneyNumber}
                                </span>
                              </p>
                              <p className="flex flex-wrap items-center justify-between gap-1">
                                <span className="text-fuchsia-700 font-bold">
                                  MTN Money :
                                </span>
                                <span className="font-mono font-extrabold text-slate-800">
                                  {depositNumbers.mtnMomoNumber}
                                </span>
                              </p>
                              <p className="text-[11px] text-slate-600 pt-1 border-t border-violet-200/70">
                                Nom du compte :{" "}
                                <strong className="text-violet-900">
                                  {depositNumbers.orangeMoneyHolder}
                                </strong>
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <SeatsProgressBar
                        totalCapacity={mc.totalCapacity}
                        confirmedSeatsCount={mc.confirmedSeatsCount}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* CORPS DE LA PAGE */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 space-y-12 sm:space-y-14">
              <ShareForumBar
                masterclassId={mc.id}
                slug={mc.slug}
                title={mc.title}
                dateFormatted={formatDateFr(mc.startDate)}
                city={
                  isOnline
                    ? `100% En Ligne (${
                        mc.meetingPlatform || "Google Meet / Zoom"
                      })`
                    : `${mc.venueName}, ${mc.city}`
                }
                startingPriceFormatted={formatMoney(minPrice, mc.currency)}
              />

              {/* 3 ÉTAPES CLAIRES */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm shadow-violet-100/50 space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 font-black flex items-center justify-center text-sm">
                    1
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Inscription & Dépôt Mobile Money
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Remplissez vos coordonnées ci-dessous et effectuez votre
                    dépôt Orange Money (
                    <strong className="text-violet-700">
                      {depositNumbers?.orangeMoneyNumber ||
                        "+237 6 88 40 15 01"}
                    </strong>
                    ) ou MTN MoMo (
                    <strong className="text-fuchsia-700">
                      {depositNumbers?.mtnMomoNumber || "682 87 78 73"}
                    </strong>
                    ).
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm shadow-violet-100/50 space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-fuchsia-100 text-fuchsia-700 font-black flex items-center justify-center text-sm">
                    2
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Pass Officiel & Groupe WhatsApp
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Vous intégrez immédiatement le{" "}
                    <strong>Groupe WhatsApp Officiel de la Masterclass</strong>{" "}
                    avec Coach Estelle et obtenez votre Pass QR participant.
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-violet-100 p-5 shadow-sm shadow-violet-100/50 space-y-2">
                  <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 font-black flex items-center justify-center text-sm">
                    3
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-800">
                    Direct sur Google Meet / Zoom
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Le jour J ({formatDateFr(mc.startDate)}), rejoignez le
                    direct via le lien <strong>Google Meet / Zoom</strong>{" "}
                    partagé dans le groupe WhatsApp et votre espace{" "}
                    <Link
                      href="/connexion"
                      className="underline font-bold text-violet-600"
                    >
                      Connexion
                    </Link>
                    .
                  </p>
                </div>
              </section>

              {/* Programme & Bénéfices */}
              <section
                id="details"
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-7 bg-white rounded-3xl border border-violet-100 p-6 sm:p-8 shadow-sm shadow-violet-100/50 space-y-6">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
                      Contenu PNL & Déroulé du Direct
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 mt-1">
                      Programme complet de la Masterclass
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
                          className="flex flex-col sm:flex-row gap-3 sm:gap-4 rounded-2xl bg-violet-50/60 border border-violet-100 p-4"
                        >
                          <span className="inline-block self-start shrink-0 rounded-lg bg-gradient-to-r from-violet-600 to-purple-500 text-white px-3 py-1 text-xs font-extrabold shadow-sm">
                            {item.timeSlot}
                          </span>
                          <div>
                            <h3 className="text-sm font-extrabold text-slate-800">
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

                <div className="lg:col-span-5 bg-gradient-to-br from-violet-50 via-purple-50/70 to-pink-50 rounded-3xl border border-violet-200 p-6 sm:p-8 space-y-5">
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-800">
                    Ce que cette Masterclass PNL va transformer pour vous :
                  </h3>
                  <ul className="space-y-3">
                    {mc.benefits.map((b, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2 className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
                        <span className="font-medium">{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="rounded-2xl bg-white/90 border border-violet-200 p-4 space-y-2 text-xs text-slate-600">
                    <p className="font-extrabold text-violet-900 flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 text-fuchsia-500" />
                      Suivez facilement sur Téléphone ou PC
                    </p>
                    <p>
                      Session en direct interactif sur{" "}
                      <strong>
                        {mc.meetingPlatform || "Google Meet ou Zoom"}
                      </strong>{" "}
                      avec séance de questions-réponses en live avec{" "}
                      <strong>{speaker?.fullName}</strong>.
                    </p>
                  </div>

                  <div className="pt-1 space-y-2.5">
                    <a
                      href="#reserver"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white font-bold py-3.5 px-5 text-sm shadow-md shadow-violet-200 transition"
                    >
                      Je réserve ma place maintenant
                      <ArrowRight className="w-4 h-4" />
                    </a>

                    {mc.whatsappGroupUrl && (
                      <a
                        href={mc.whatsappGroupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-bold py-3 px-5 text-xs transition"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Intégrer le Groupe WhatsApp Officiel
                      </a>
                    )}
                  </div>
                </div>
              </section>

              <MasterclassBookingSection
                masterclassId={mc.id}
                masterclassTitle={mc.title}
                currency={mc.currency}
                status={mc.status}
                remainingSeats={mc.remainingSeats}
                ticketTiers={mc.ticketTiers}
                depositNumbers={depositNumbers}
              />

              {speaker && <SpeakerBioSection speaker={speaker} />}

              <PastEditionsShowcase pastMasterclasses={pastMasterclasses} />

              {/* FAQ */}
              {mc.faq.length > 0 && (
                <section className="bg-white rounded-3xl border border-violet-100 p-6 sm:p-10 shadow-sm shadow-violet-100/50">
                  <div className="max-w-3xl mx-auto space-y-6">
                    <div className="text-center">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-600">
                        <HelpCircle className="w-4 h-4 text-fuchsia-500" />{" "}
                        Questions fréquentes
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 mt-1">
                        Tout savoir avant de vous inscrire
                      </h2>
                    </div>

                    <div className="space-y-3">
                      {mc.faq.map((f, idx) => (
                        <details
                          key={idx}
                          className="group rounded-2xl border border-violet-100 bg-violet-50/40 px-5 py-4"
                        >
                          <summary className="cursor-pointer font-bold text-sm sm:text-base text-slate-800 list-none flex items-center justify-between gap-3">
                            <span>{f.question}</span>
                            <span className="text-fuchsia-500 font-black group-open:rotate-45 transition">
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
              )}
            </div>
          </>
        ) : (
          <div className="max-w-5xl mx-auto px-4 py-16 space-y-12">
            <div className="bg-white rounded-3xl border border-violet-100 p-10 text-center">
              <h1 className="text-2xl font-extrabold text-slate-800">
                La prochaine Masterclass sera annoncée très bientôt !
              </h1>
            </div>
            {speaker && <SpeakerBioSection speaker={speaker} />}
            <PastEditionsShowcase pastMasterclasses={pastMasterclasses} />
          </div>
        )}
      </main>

      {/* PIED DE PAGE CLAIR EN LAVANDE DOUCE (ZÉRO NOIR) */}
      <footer className="bg-violet-100/70 text-slate-600 border-t border-violet-200 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-center sm:text-left">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              alt="Logo"
              className="w-9 h-9 rounded-xl object-cover border border-violet-300 bg-white"
            />
            <p>
              © {new Date().getFullYear()}{" "}
              <strong className="text-violet-900">
                {speaker?.fullName || "Coach Estelle Sidonie Epse NGOM"}
              </strong>{" "}
              • {speaker?.emailContact || "estellesidonie111@gmail.com"}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/connexion"
              className="text-violet-700 hover:text-violet-900 font-bold transition"
            >
              Retrouver mon billet
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-fuchsia-600 hover:text-fuchsia-700 font-bold transition"
            >
              <Lock className="w-3.5 h-3.5" /> Connexion Coach / Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* Barre Mobile Sticky */}
      {mc && (
        <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-violet-200 px-3 py-2.5 flex items-center gap-2 shadow-2xl">
          <a
            href="#reserver"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-extrabold py-3 px-4 text-xs shadow"
          >
            S&apos;inscrire ({formatMoney(minPrice, mc.currency)})
          </a>
          {speaker?.whatsappNumber && (
            <a
              href={buildWhatsAppUrl(
                speaker.whatsappNumber,
                `Bonjour Coach Estelle, je souhaite participer à la Masterclass PNL du 1er Janvier 2027.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-teal-500 text-white font-extrabold py-3 px-3.5 text-xs"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          )}
        </div>
      )}

      {/* Bouton flottant WhatsApp Desktop */}
      {speaker?.whatsappNumber && (
        <a
          href={buildWhatsAppUrl(
            speaker.whatsappNumber,
            `Bonjour Coach Estelle, j'ai vu le lien de votre Masterclass PNL et j'aimerais un renseignement.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contacter Coach Estelle sur WhatsApp"
          className="hidden sm:inline-flex fixed bottom-5 right-5 z-40 items-center gap-2 rounded-full bg-teal-500 hover:bg-teal-600 text-white font-extrabold px-4 py-3 text-xs shadow-xl shadow-teal-500/25 transition"
        >
          <MessageCircle className="w-5 h-5" />
          <span>Écrire à Coach Estelle</span>
        </a>
      )}
    </div>
  );
}
