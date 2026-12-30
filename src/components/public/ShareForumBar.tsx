"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function ShareForumBar({
  masterclassId,
  slug,
  title,
  dateFormatted,
  city,
  startingPriceFormatted,
}: {
  masterclassId: string;
  slug: string;
  title: string;
  dateFormatted: string;
  city: string;
  startingPriceFormatted: string;
}) {
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);

    const params = new URLSearchParams(window.location.search);
    const utmSource =
      params.get("utm_source") || params.get("source") || undefined;
    const utmMedium = params.get("utm_medium") || undefined;
    const utmCampaign = params.get("utm_campaign") || undefined;

    if (utmSource) {
      sessionStorage.setItem(
        "mc_utm_attribution",
        JSON.stringify({ utmSource, utmMedium, utmCampaign })
      );
    }

    const trackedKey = `mc_tracked_${masterclassId}`;
    if (!sessionStorage.getItem(trackedKey)) {
      sessionStorage.setItem(trackedKey, "1");
      fetch("/api/public/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          masterclassId,
          utmSource: utmSource || "direct",
          utmMedium,
          utmCampaign,
          refererUrl: document.referrer || undefined,
        }),
      }).catch(() => null);
    }
  }, [masterclassId]);

  const baseUrl = origin ? `${origin}/m/${slug}` : `/m/${slug}`;
  const shareText = `✨ *${title}*\n💻 Format : ${city}\n📅 Date : ${dateFormatted}\n💳 Participation : ${startingPriceFormatted}\n\nDécouvre le programme et inscris-toi ici :`;

  const handleCopy = async () => {
    const linkToCopy = `${baseUrl}?utm_source=forum_copy`;
    try {
      await navigator.clipboard.writeText(`${shareText}\n${linkToCopy}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText}\n${baseUrl}?utm_source=whatsapp_forum`
  )}`;

  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
    `${baseUrl}?utm_source=facebook_forum`
  )}`;

  return (
    <div className="bg-white border border-violet-200/80 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
          <Share2 className="w-5 h-5" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-slate-900">
            Partager cette Masterclass dans un forum ou à un proche
          </p>
          <p className="text-xs text-slate-500">
            Invite tes amis et collègues à démarrer 2027 avec Coach Estelle
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 px-4 py-2.5 text-xs font-extrabold transition"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/uploads/brands/whatsapp.png"
            alt="WhatsApp"
            className="w-4 h-4 rounded object-contain"
          />
          WhatsApp
        </a>
        <a
          href={facebookShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-800 px-4 py-2.5 text-xs font-extrabold transition"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/uploads/brands/facebook.png"
            alt="Facebook"
            className="w-4 h-4 rounded-full object-contain"
          />
          Facebook
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-100 hover:bg-violet-200 text-violet-800 px-4 py-2.5 text-xs font-extrabold transition"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              Copié !
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copier le lien
            </>
          )}
        </button>
      </div>
    </div>
  );
}
