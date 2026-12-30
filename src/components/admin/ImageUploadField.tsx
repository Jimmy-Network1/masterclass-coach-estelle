"use client";

import { useRef, useState } from "react";
import { Film, ImagePlus, Loader2, Upload } from "lucide-react";

export function ImageUploadField({
  label,
  value,
  onChange,
  onMediaTypeDetected,
  allowVideo = false,
  helperText,
}: {
  label: string;
  value: string;
  onChange: (newUrl: string) => void;
  onMediaTypeDetected?: (type: "IMAGE" | "VIDEO") => void;
  allowVideo?: boolean;
  helperText?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const isVideoValue = /\.(mp4|webm|mov|ogg)(\?|$)/i.test(value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Échec de l'envoi.");
      } else if (data.url) {
        onChange(data.url);
        if (onMediaTypeDetected && data.mediaType) {
          onMediaTypeDetected(data.mediaType);
        }
      }
    } catch {
      setErr("Erreur réseau pendant l'envoi du fichier.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-20 h-20 rounded-2xl border border-violet-300 bg-violet-50 overflow-hidden flex items-center justify-center shrink-0">
          {value ? (
            isVideoValue ? (
              <Film className="w-7 h-7 text-violet-600" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt={label}
                className="w-full h-full object-cover object-top"
              />
            )
          ) : (
            <ImagePlus className="w-6 h-6 text-slate-400" />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={allowVideo ? "image/*,video/mp4,video/webm,video/quicktime" : "image/*"}
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-4 py-2 text-xs transition"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  {allowVideo
                    ? "Choisir une photo ou vidéo (.mp4) sur mon PC / Téléphone"
                    : "Choisir une image sur mon PC / Téléphone"}
                </>
              )}
            </button>
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ou collez un lien (/uploads/... ou https://...)"
            className="w-full rounded-xl border border-violet-300 px-3 py-1.5 text-xs text-slate-600"
          />
          {helperText && (
            <p className="text-[11px] text-slate-500">{helperText}</p>
          )}
          {err && <p className="text-xs font-bold text-red-600">{err}</p>}
        </div>
      </div>
    </div>
  );
}
