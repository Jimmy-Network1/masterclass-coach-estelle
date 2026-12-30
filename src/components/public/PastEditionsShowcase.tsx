"use client";

import { useState } from "react";
import { Calendar, Camera, MapPin, Play, Quote, Star, Users, X } from "lucide-react";
import { formatShortDateFr } from "@/config/constants";

export interface PastEditionView {
  id: string;
  title: string;
  subtitle: string;
  startDate: string | Date;
  city: string;
  country: string;
  venueName: string;
  coverImageUrl: string;
  recapSummary?: string | null;
  attendeesCountActual?: number | null;
  confirmedSeatsCount: number;
  satisfactionRate?: number | null;
  medias: Array<{
    id: string;
    type?: string;
    url: string;
    caption?: string | null;
  }>;
  testimonials: Array<{
    id: string;
    authorName: string;
    authorRole: string;
    rating: number;
    content: string;
  }>;
}

function isVideoMedia(media: { type?: string; url: string }) {
  return (
    media.type === "VIDEO" || /\.(mp4|webm|mov|ogg)(\?|$)/i.test(media.url)
  );
}

export function PastEditionsShowcase({
  pastMasterclasses,
}: {
  pastMasterclasses: PastEditionView[];
}) {
  const [lightboxMedia, setLightboxMedia] = useState<{
    url: string;
    isVideo: boolean;
    caption?: string | null;
  } | null>(null);

  if (!pastMasterclasses || pastMasterclasses.length === 0) {
    return null;
  }

  return (
    <section id="anciennes-editions" className="space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-100 text-fuchsia-700 px-4 py-1 text-xs font-extrabold uppercase tracking-wider mb-3">
          <Camera className="w-3.5 h-3.5" /> Photos, Vidéos & Bilans Réels
        </span>
        <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-800">
          Retour sur nos anciennes Masterclasses & Interventions
        </h2>
        <p className="text-slate-600 text-sm sm:text-base mt-2">
          Découvrez Coach Estelle Sidonie Epse NGOM sur le terrain lors de ses
          précédentes masterclasses et conférences.
        </p>
      </div>

      <div className="space-y-10">
        {pastMasterclasses.map((edition) => {
          const attendees =
            edition.attendeesCountActual || edition.confirmedSeatsCount;
          const gallery =
            edition.medias.length > 0
              ? edition.medias
              : [
                  {
                    id: "cover",
                    type: "IMAGE",
                    url: edition.coverImageUrl,
                    caption: edition.title,
                  },
                ];

          return (
            <div
              key={edition.id}
              className="bg-white rounded-3xl border border-violet-100 overflow-hidden shadow-sm shadow-violet-100/50"
            >
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-violet-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500 mb-1.5">
                      <span className="inline-flex items-center gap-1 text-violet-700 bg-violet-100 px-2.5 py-1 rounded-lg">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatShortDateFr(edition.startDate)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-fuchsia-400" />
                        {edition.venueName}, {edition.city}
                      </span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-slate-800">
                      {edition.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {edition.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="rounded-2xl bg-violet-50 border border-violet-200 px-4 py-2.5 text-center">
                      <span className="flex items-center justify-center gap-1 text-lg font-black text-violet-800">
                        <Users className="w-4 h-4 text-violet-600" />
                        {attendees}+
                      </span>
                      <span className="block text-[11px] text-violet-600 font-semibold">
                        Participants
                      </span>
                    </div>
                    {edition.satisfactionRate && (
                      <div className="rounded-2xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-center">
                        <span className="flex items-center justify-center gap-1 text-lg font-black text-teal-700">
                          <Star className="w-4 h-4 fill-teal-500 text-teal-500" />
                          {edition.satisfactionRate}%
                        </span>
                        <span className="block text-[11px] text-teal-700 font-semibold">
                          Satisfaits
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {edition.recapSummary && (
                  <div className="rounded-2xl bg-violet-50/70 border border-violet-200/70 p-4 sm:p-5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-violet-700 mb-1">
                      Comment ça s&apos;est passé :
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {edition.recapSummary}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-500 mb-3">
                    Photos & Vidéos de l&apos;événement (cliquez pour afficher en
                    plein écran)
                  </p>
                  <div
                    className={`grid grid-cols-1 ${
                      gallery.length === 1
                        ? "sm:grid-cols-1 max-w-3xl"
                        : gallery.length === 2
                        ? "sm:grid-cols-2"
                        : "sm:grid-cols-3"
                    } gap-4`}
                  >
                    {gallery.map((item) => {
                      const isVid = isVideoMedia(item);
                      return isVid ? (
                        <div
                          key={item.id}
                          className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-violet-100 border border-violet-200 shadow-sm"
                        >
                          <video
                            src={item.url}
                            controls
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxMedia({
                                url: item.url,
                                isVideo: true,
                                caption: item.caption,
                              })
                            }
                            className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-violet-600/90 text-white px-2.5 py-1 text-[10px] font-bold shadow"
                          >
                            <Play className="w-3 h-3" /> Plein écran
                          </button>
                        </div>
                      ) : (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setLightboxMedia({
                              url: item.url,
                              isVideo: false,
                              caption: item.caption,
                            })
                          }
                          className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-violet-50 border border-violet-200/80 text-left focus:outline-none shadow-sm"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt={item.caption || edition.title}
                            className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-300"
                          />
                          {item.caption && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-violet-950/85 via-violet-900/40 to-transparent p-3.5">
                              <p className="text-xs text-white font-semibold line-clamp-2">
                                {item.caption}
                              </p>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {edition.testimonials.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {edition.testimonials.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-2xl bg-fuchsia-50/40 border border-fuchsia-100 p-4 flex flex-col justify-between gap-3"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-0.5 text-fuchsia-500">
                              {Array.from({ length: t.rating }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className="w-3.5 h-3.5 fill-fuchsia-500"
                                />
                              ))}
                            </div>
                            <Quote className="w-4 h-4 text-violet-200" />
                          </div>
                          <p className="text-sm text-slate-700 italic leading-relaxed">
                            &ldquo;{t.content}&rdquo;
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-violet-900">
                            {t.authorName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {t.authorRole}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {lightboxMedia && (
        <div
          onClick={() => setLightboxMedia(null)}
          className="fixed inset-0 z-50 bg-violet-950/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden border border-violet-200 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxMedia(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-violet-600 text-white flex items-center justify-center hover:bg-violet-700"
            >
              <X className="w-5 h-5" />
            </button>
            {lightboxMedia.isVideo ? (
              <video
                src={lightboxMedia.url}
                controls
                autoPlay
                className="w-full max-h-[78vh] bg-black"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={lightboxMedia.url}
                alt={lightboxMedia.caption || "Photo Masterclass"}
                className="w-full max-h-[78vh] object-contain bg-violet-50"
              />
            )}
            {lightboxMedia.caption && (
              <div className="p-4 text-center text-sm font-semibold text-slate-700">
                {lightboxMedia.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
