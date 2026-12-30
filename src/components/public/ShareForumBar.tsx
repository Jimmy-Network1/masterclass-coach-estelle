"use client";

import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";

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
    <div className="bg-white border border-violet-100 rounded-2xl p-4 shadow-sm shadow-violet-100/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
          <Share2 className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-800">
            Partager cette Masterclass dans un forum ou à un proche
          </p>
          <p className="text-xs text-slate-500">
            Lien prêt avec aperçu complet (date, format & tarif)
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white px-3.5 py-2 text-xs font-bold transition"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp
        </a>
        <a
          href={facebookShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white px-3.5 py-2 text-xs font-bold transition"
        >
          Facebook
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 px-3.5 py-2 text-xs font-bold transition"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-teal-600" />
              Message + Lien copiés !
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copier pour un forum
            </>
          )}
        </button>
      </div>
    </div>
  );
}
