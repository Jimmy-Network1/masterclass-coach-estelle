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
    <section id="anciennes-editions" className="scroll-mt-20 space-y-6">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5b21b6]">
          <Camera className="w-3.5 h-3.5" /> Éditions précédentes & Retours
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
          Anciennes Masterclasses & Conférences
        </h2>
      </div>

      <div className="space-y-6">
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
              className="bg-white rounded-3xl border border-purple-100 overflow-hidden shadow-sm p-5 sm:p-7 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-purple-100">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                    <span className="inline-flex items-center gap-1 text-[#4c1d95] bg-purple-100 px-2.5 py-0.5 rounded-md">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatShortDateFr(edition.startDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {edition.city}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {edition.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="rounded-xl bg-[#f7f6fb] border border-purple-100 px-3 py-1.5 text-center">
                    <span className="flex items-center justify-center gap-1 text-sm font-black text-[#4c1d95]">
                      <Users className="w-3.5 h-3.5" />
                      {attendees}+
                    </span>
                    <span className="block text-[10px] text-slate-500 font-semibold">
                      Participants
                    </span>
                  </div>
                  {edition.satisfactionRate && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-center">
                      <span className="flex items-center justify-center gap-1 text-sm font-black text-emerald-700">
                        <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                        {edition.satisfactionRate}%
                      </span>
                      <span className="block text-[10px] text-emerald-700 font-semibold">
                        Satisfaits
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {edition.recapSummary && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {edition.recapSummary}
                </p>
              )}

              <div
                className={`grid grid-cols-1 ${
                  gallery.length === 1
                    ? "sm:grid-cols-1 max-w-2xl"
                    : gallery.length === 2
                    ? "sm:grid-cols-2"
                    : "sm:grid-cols-3"
                } gap-3.5`}
              >
                {gallery.map((item) => {
                  const isVid = isVideoMedia(item);
                  return isVid ? (
                    <div
                      key={item.id}
                      className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-100 border border-purple-100"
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
                        className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#4c1d95] text-white px-2.5 py-1 text-[10px] font-bold"
                      >
                        <Play className="w-3 h-3" /> Agrandir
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
                      className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-100 border border-purple-100 text-left focus:outline-none"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.url}
                        alt={item.caption || edition.title}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-300"
                      />
                      {item.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/80 via-slate-900/35 to-transparent p-3">
                          <p className="text-[11px] text-white font-medium line-clamp-2">
                            {item.caption}
                          </p>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {edition.testimonials.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                  {edition.testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl bg-[#f7f6fb] border border-purple-100 p-4 flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: t.rating }).map((_, idx) => (
                              <Star
                                key={idx}
                                className="w-3.5 h-3.5 fill-amber-500"
                              />
                            ))}
                          </div>
                          <Quote className="w-4 h-4 text-purple-200" />
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                          &ldquo;{t.content}&rdquo;
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">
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
          );
        })}
      </div>

      {lightboxMedia && (
        <div
          onClick={() => setLightboxMedia(null)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden border border-purple-200 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxMedia(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#4c1d95] text-white flex items-center justify-center"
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
                className="w-full max-h-[78vh] object-contain bg-slate-50"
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
