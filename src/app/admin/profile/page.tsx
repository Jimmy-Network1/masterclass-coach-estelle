"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Save } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { ImageUploadField } from "@/components/admin/ImageUploadField";

export default function AdminSpeakerProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [headline, setHeadline] = useState("");
  const [shortBio, setShortBio] = useState("");
  const [fullBio, setFullBio] = useState("");
  const [logoUrl, setLogoUrl] = useState("/uploads/logo-esn.jpg");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [yearsExperience, setYearsExperience] = useState(10);
  const [totalStudentsTrained, setTotalStudentsTrained] = useState(500);
  const [totalEditionsCount, setTotalEditionsCount] = useState(10);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [emailContact, setEmailContact] = useState("");

  useEffect(() => {
    fetch("/api/admin/speaker")
      .then((r) => r.json())
      .then((d) => {
        if (d.speaker) {
          const s = d.speaker;
          setFullName(s.fullName || "");
          setTitle(s.title || "");
          setHeadline(s.headline || "");
          setShortBio(s.shortBio || "");
          setFullBio(s.fullBio || "");
          setLogoUrl(s.logoUrl || "/uploads/logo-esn.jpg");
          setAvatarUrl(s.avatarUrl || "");
          setYearsExperience(s.yearsExperience || 10);
          setTotalStudentsTrained(s.totalStudentsTrained || 0);
          setTotalEditionsCount(s.totalEditionsCount || 0);
          setWhatsappNumber(s.whatsappNumber || "");
          setEmailContact(s.emailContact || "");
        }
        setLoading(false);
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedOk(false);
    const res = await fetch("/api/admin/speaker", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        title,
        headline,
        shortBio,
        fullBio,
        logoUrl,
        avatarUrl,
        yearsExperience: Number(yearsExperience),
        totalStudentsTrained: Number(totalStudentsTrained),
        totalEditionsCount: Number(totalEditionsCount),
        whatsappNumber,
        emailContact,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-violet-50">
      <AdminNav />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-violet-600" />
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl border border-violet-200 p-6 sm:p-8 shadow-sm space-y-6"
          >
            <div>
              <h1 className="text-2xl font-black text-slate-900">
                Logo, Photo & Biographie de la Coach
              </h1>
              <p className="text-xs text-slate-500">
                Téléversez directement la vraie photo de Coach Estelle et son
                logo depuis votre ordinateur ou téléphone.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 rounded-2xl bg-violet-50/60 border border-violet-200 p-5">
              <ImageUploadField
                label="Logo Officiel (affiché en haut du site)"
                value={logoUrl}
                onChange={setLogoUrl}
                helperText="Format carré recommandé (PNG, JPG, WEBP)"
              />

              <ImageUploadField
                label="Photo Portrait de la Coach *"
                value={avatarUrl}
                onChange={setAvatarUrl}
                helperText="Choisissez une belle photo portrait de Coach Estelle"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom complet affiché *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Titre / Spécialité *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phrase d&apos;autorité (Headline) *
                </label>
                <input
                  type="text"
                  required
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Numéro WhatsApp de la Coach *
                </label>
                <input
                  type="text"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email de contact *
                </label>
                <input
                  type="email"
                  required
                  value={emailContact}
                  onChange={(e) => setEmailContact(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Années d&apos;expérience
                </label>
                <input
                  type="number"
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(Number(e.target.value))}
                  className="w-full rounded-xl border border-violet-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Personnes accompagnées
                </label>
                <input
                  type="number"
                  value={totalStudentsTrained}
                  onChange={(e) =>
                    setTotalStudentsTrained(Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-violet-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Masterclasses réalisées
                </label>
                <input
                  type="number"
                  value={totalEditionsCount}
                  onChange={(e) => setTotalEditionsCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-violet-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Résumé court *
              </label>
              <textarea
                rows={2}
                required
                value={shortBio}
                onChange={(e) => setShortBio(e.target.value)}
                className="w-full rounded-xl border border-violet-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Biographie détaillée (son parcours en PNL, sa mission) *
              </label>
              <textarea
                rows={4}
                required
                value={fullBio}
                onChange={(e) => setFullBio(e.target.value)}
                className="w-full rounded-xl border border-violet-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-6 py-3 text-xs transition"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Enregistrer Photo, Logo & Biographie
              </button>
              {savedOk && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700">
                  <Check className="w-4 h-4" /> Mis à jour sur le site !
                </span>
              )}
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
