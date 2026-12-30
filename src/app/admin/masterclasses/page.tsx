"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArchiveRestore,
  Camera,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MessageSquareQuote,
  Plus,
} from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { formatMoney, formatShortDateFr } from "@/config/constants";

interface AdminMasterclassItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  status: string;
  startDate: string;
  venueName: string;
  city: string;
  currency: string;
  totalCapacity: number;
  confirmedSeatsCount: number;
  ticketTiers: Array<{ id: string; name: string; priceAmount: number }>;
  medias: Array<{ id: string; url: string; caption?: string | null }>;
}

export default function AdminMasterclassesPage() {
  const [list, setList] = useState<AdminMasterclassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // États formulaire nouvelle masterclass
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [venueName, setVenueName] = useState("");
  const [venueAddress, setVenueAddress] = useState("");
  const [city, setCity] = useState("Douala");
  const [country, setCountry] = useState("Cameroun");
  const [currency, setCurrency] = useState<"XAF" | "XOF" | "EUR" | "USD">("XAF");
  const [totalCapacity, setTotalCapacity] = useState(40);
  const [coverImageUrl, setCoverImageUrl] = useState(
    "/uploads/pnl-cover-2027.svg"
  );
  const [format, setFormat] = useState<"ONLINE" | "IN_PERSON" | "HYBRID">(
    "ONLINE"
  );
  const [whatsappGroupUrl, setWhatsappGroupUrl] = useState(
    "https://chat.whatsapp.com/Kuh5jcpCCIl59CoEubMymI?s=cl&p=a&iam=2"
  );
  const [onlineMeetingUrl, setOnlineMeetingUrl] = useState("");
  const [standardPrice, setStandardPrice] = useState(25000);
  const [vipPrice, setVipPrice] = useState(50000);

  // Modales rapides Bilan Archive / Photo / Témoignage
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [recapSummary, setRecapSummary] = useState("");
  const [attendeesActual, setAttendeesActual] = useState(40);

  const [mediaTargetId, setMediaTargetId] = useState<string | null>(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaCaption, setMediaCaption] = useState("");
  const [mediaType, setMediaType] = useState<"IMAGE" | "VIDEO">("IMAGE");

  const [testiTargetId, setTestiTargetId] = useState<string | null>(null);
  const [testiAuthor, setTestiAuthor] = useState("");
  const [testiRole, setTestiRole] = useState("");
  const [testiContent, setTestiContent] = useState("");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/masterclasses");
    if (res.ok) {
      const data = await res.json();
      setList(data.masterclasses || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/masterclasses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle,
        description,
        format,
        startDate,
        venueName,
        venueAddress,
        city,
        country,
        currency,
        totalCapacity,
        coverImageUrl,
        whatsappGroupUrl,
        onlineMeetingUrl,
        meetingPlatform: "Google Meet / Zoom",
        isFeatured: true,
        benefits: [
          "Formation intensive orientée pratique et résultats",
          "Supports complets et modèles prêts à l'emploi",
          "Attestation officielle & réseautage inclus",
        ],
        program: [
          {
            timeSlot: "09h00 - 12h30",
            moduleTitle: "Première partie : Méthode & Diagnostic",
            details: "Fondamentaux pratiques et études de cas réels.",
          },
          {
            timeSlot: "14h00 - 17h00",
            moduleTitle: "Deuxième partie : Atelier d'Application & Plan d'action",
            details: "Mise en pratique guidée et feuille de route.",
          },
        ],
        faq: [
          {
            question: "Comment recevoir mon billet ?",
            answer:
              "Votre Pass avec QR Code s'affiche immédiatement après paiement Mobile Money.",
          },
        ],
        ticketTiers: [
          {
            name: "Pass Standard",
            description: "Accès complet + supports + pause-café",
            priceAmount: Number(standardPrice),
            perks: ["Accès salle", "Supports inclus", "Attestation"],
            sortOrder: 1,
          },
          ...(Number(vipPrice) > 0
            ? [
                {
                  name: "Pass VIP",
                  description: "1er rang + accompagnement privilégié",
                  priceAmount: Number(vipPrice),
                  perks: [
                    "Place 1er rang",
                    "Supports & bonus VIP",
                    "Session coaching dédiée",
                  ],
                  sortOrder: 2,
                },
              ]
            : []),
        ],
      }),
    });

    setSaving(false);
    if (res.ok) {
      setShowNewForm(false);
      setTitle("");
      setSubtitle("");
      setDescription("");
      await fetchAll();
    }
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingId) return;
    setSaving(true);
    await fetch(`/api/admin/masterclasses/${completingId}/complete`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recapSummary,
        attendeesCountActual: Number(attendeesActual),
        satisfactionRate: 98,
      }),
    });
    setSaving(false);
    setCompletingId(null);
    setRecapSummary("");
    await fetchAll();
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaTargetId) return;
    setSaving(true);
    await fetch(`/api/admin/masterclasses/${mediaTargetId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ADD_MEDIA",
        media: { url: mediaUrl, caption: mediaCaption, type: mediaType },
      }),
    });
    setSaving(false);
    setMediaTargetId(null);
    setMediaUrl("");
    setMediaCaption("");
    await fetchAll();
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testiTargetId) return;
    setSaving(true);
    await fetch(`/api/admin/masterclasses/${testiTargetId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ADD_TESTIMONIAL",
        testimonial: {
          authorName: testiAuthor,
          authorRole: testiRole,
          rating: 5,
          content: testiContent,
        },
      }),
    });
    setSaving(false);
    setTestiTargetId(null);
    setTestiAuthor("");
    setTestiRole("");
    setTestiContent("");
    await fetchAll();
  };

  return (
    <div className="min-h-screen bg-violet-50">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-900">
              Masterclasses & Anciennes Éditions
            </h1>
            <p className="text-xs text-slate-500">
              Créez une nouvelle date ou enrichissez les photos et témoignages
              des anciennes masterclasses.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewForm(!showNewForm)}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-4 py-2.5 text-xs transition"
          >
            <Plus className="w-4 h-4" />
            {showNewForm ? "Fermer" : "Nouvelle Masterclass"}
          </button>
        </div>

        {showNewForm && (
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-3xl border border-violet-200 p-6 shadow-md space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">
              Lancer une nouvelle Masterclass
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Titre *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Masterclass Pâtisserie Pro & Business"
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Date & Heure *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Accroche / Sous-titre *
                </label>
                <input
                  type="text"
                  required
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Une phrase percutante visible dans les forums"
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Lieu (Hôtel / Salle) *
                </label>
                <input
                  type="text"
                  required
                  value={venueName}
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="Ex: Hôtel Krystal Palace"
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quartier / Adresse *
                </label>
                <input
                  type="text"
                  required
                  value={venueAddress}
                  onChange={(e) => setVenueAddress(e.target.value)}
                  placeholder="Ex: Boulevard de la Liberté, Akwa"
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ville & Pays *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="rounded-xl border border-violet-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="rounded-xl border border-violet-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Devise
                  </label>
                  <select
                    value={currency}
                    onChange={(e) =>
                      setCurrency(e.target.value as "XAF" | "XOF" | "EUR" | "USD")
                    }
                    className="w-full rounded-xl border border-violet-300 px-2 py-2 text-sm"
                  >
                    <option value="XAF">XAF (FCFA)</option>
                    <option value="XOF">XOF (FCFA)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prix Standard
                  </label>
                  <input
                    type="number"
                    required
                    value={standardPrice}
                    onChange={(e) => setStandardPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-violet-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prix VIP (0=non)
                  </label>
                  <input
                    type="number"
                    value={vipPrice}
                    onChange={(e) => setVipPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-violet-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Capacité totale (places)
                </label>
                <input
                  type="number"
                  required
                  value={totalCapacity}
                  onChange={(e) => setTotalCapacity(Number(e.target.value))}
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Format
                </label>
                <select
                  value={format}
                  onChange={(e) =>
                    setFormat(
                      e.target.value as "ONLINE" | "IN_PERSON" | "HYBRID"
                    )
                  }
                  className="w-full rounded-xl border border-violet-300 px-3 py-2 text-sm"
                >
                  <option value="ONLINE">100% En Ligne (Meet / Zoom)</option>
                  <option value="IN_PERSON">En Présentiel</option>
                  <option value="HYBRID">Hybride</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Lien Groupe WhatsApp
                </label>
                <input
                  type="url"
                  value={whatsappGroupUrl}
                  onChange={(e) => setWhatsappGroupUrl(e.target.value)}
                  placeholder="https://chat.whatsapp.com/..."
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Lien Google Meet / Zoom (optionnel)
                </label>
                <input
                  type="url"
                  value={onlineMeetingUrl}
                  onChange={(e) => setOnlineMeetingUrl(e.target.value)}
                  placeholder="https://meet.google.com/... ou https://zoom.us/..."
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <ImageUploadField
                  label="Affiche / Image de couverture de la Masterclass"
                  value={coverImageUrl}
                  onChange={setCoverImageUrl}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description complète *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Détaillez le contenu et les objectifs..."
                  className="w-full rounded-xl border border-violet-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-6 py-3 text-xs"
            >
              {saving ? "Création..." : "Publier la Masterclass & Générer le lien"}
            </button>
          </form>
        )}

        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-violet-600" />
          </div>
        ) : (
          <div className="space-y-4">
            {list.map((mc) => (
              <div
                key={mc.id}
                className="bg-white rounded-3xl border border-violet-200 p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase ${
                          mc.status === "PUBLISHED"
                            ? "bg-teal-100 text-teal-800"
                            : mc.status === "COMPLETED"
                            ? "bg-violet-100 text-slate-700"
                            : "bg-violet-100 text-violet-800"
                        }`}
                      >
                        {mc.status === "PUBLISHED"
                          ? "Active (Ouverte)"
                          : mc.status === "COMPLETED"
                          ? "Ancienne Édition (Vitrine)"
                          : mc.status}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatShortDateFr(mc.startDate)} • {mc.venueName} (
                        {mc.city})
                      </span>
                    </div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {mc.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Places :{" "}
                      <strong>
                        {mc.confirmedSeatsCount} / {mc.totalCapacity}
                      </strong>{" "}
                      • Tarifs :{" "}
                      {mc.ticketTiers
                        .map((t) => `${t.name} (${formatMoney(t.priceAmount, mc.currency)})`)
                        .join(" | ")}{" "}
                      • Photos galerie : {mc.medias.length}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {mc.status === "PUBLISHED" && (
                      <a
                        href={`/m/${mc.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-violet-50 hover:bg-violet-100 text-slate-800 px-3 py-2 text-xs font-bold"
                      >
                        Ouvrir le lien <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setMediaTargetId(mc.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-violet-300 hover:bg-violet-50/60 text-slate-800 px-3 py-2 text-xs font-bold"
                    >
                      <Camera className="w-3.5 h-3.5 text-violet-600" />+ Photo / Vidéo
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestiTargetId(mc.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-violet-300 hover:bg-violet-50/60 text-slate-800 px-3 py-2 text-xs font-bold"
                    >
                      <MessageSquareQuote className="w-3.5 h-3.5 text-teal-600" />
                      + Témoignage
                    </button>
                    {(mc.status === "PUBLISHED" || mc.status === "SOLD_OUT") && (
                      <button
                        type="button"
                        onClick={() => {
                          setCompletingId(mc.id);
                          setAttendeesActual(
                            Math.max(1, mc.confirmedSeatsCount)
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-violet-600 hover:bg-violet-700 text-white px-3 py-2 text-xs font-bold"
                      >
                        <ArchiveRestore className="w-3.5 h-3.5" />
                        Clôturer en Archive
                      </button>
                    )}
                  </div>
                </div>

                {/* Formulaire inline Clôture -> Anciennes Masterclasses */}
                {completingId === mc.id && (
                  <form
                    onSubmit={handleCompleteSubmit}
                    className="rounded-2xl bg-violet-50 border border-violet-200 p-4 space-y-3"
                  >
                    <p className="text-xs font-extrabold text-violet-900">
                      Basculer cette session dans &ldquo;Anciennes
                      Masterclasses&rdquo; (Preuve sociale)
                    </p>
                    <textarea
                      required
                      rows={2}
                      placeholder="Racontez comment ça s'est passé (ambiance, résultats, points forts)..."
                      value={recapSummary}
                      onChange={(e) => setRecapSummary(e.target.value)}
                      className="w-full rounded-xl border border-violet-300 bg-white px-3 py-2 text-xs"
                    />
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        value={attendeesActual}
                        onChange={(e) =>
                          setAttendeesActual(Number(e.target.value))
                        }
                        className="w-32 rounded-xl border border-violet-300 bg-white px-3 py-1.5 text-xs"
                        placeholder="Participants"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-xl bg-teal-600 text-white font-bold px-4 py-1.5 text-xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompletingId(null)}
                        className="text-xs text-slate-500"
                      >
                        Annuler
                      </button>
                    </div>
                  </form>
                )}

                {/* Formulaire inline Ajout Photo depuis PC/Téléphone */}
                {mediaTargetId === mc.id && (
                  <form
                    onSubmit={handleAddMedia}
                    className="rounded-2xl bg-violet-50/60 border border-violet-200 p-4 space-y-3"
                  >
                    <ImageUploadField
                      label="Téléverser une photo ou vidéo (.mp4) de cette Masterclass"
                      value={mediaUrl}
                      onChange={setMediaUrl}
                      onMediaTypeDetected={setMediaType}
                      allowVideo
                    />
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        placeholder="Légende de la photo (ex: Atelier pratique PNL)"
                        value={mediaCaption}
                        onChange={(e) => setMediaCaption(e.target.value)}
                        className="flex-1 rounded-xl border border-violet-300 bg-white px-3 py-2 text-xs"
                      />
                      <button
                        type="submit"
                        disabled={!mediaUrl}
                        className="rounded-xl bg-violet-600 disabled:opacity-50 text-white font-bold px-4 py-2 text-xs"
                      >
                        Ajouter à la galerie
                      </button>
                      <button
                        type="button"
                        onClick={() => setMediaTargetId(null)}
                        className="text-xs text-slate-500 px-2"
                      >
                        Fermer
                      </button>
                    </div>
                  </form>
                )}

                {/* Formulaire inline Ajout Témoignage */}
                {testiTargetId === mc.id && (
                  <form
                    onSubmit={handleAddTestimonial}
                    className="rounded-2xl bg-violet-50/60 border border-violet-200 p-4 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Nom du participant (ex: Clarisse B.)"
                        value={testiAuthor}
                        onChange={(e) => setTestiAuthor(e.target.value)}
                        className="rounded-xl border border-violet-300 bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Profil / Ville (ex: Entrepreneure — Douala)"
                        value={testiRole}
                        onChange={(e) => setTestiRole(e.target.value)}
                        className="rounded-xl border border-violet-300 bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      placeholder="Son retour d'expérience..."
                      value={testiContent}
                      onChange={(e) => setTestiContent(e.target.value)}
                      className="w-full rounded-xl border border-violet-300 bg-white px-3 py-2 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="rounded-xl bg-teal-600 text-white font-bold px-4 py-1.5 text-xs"
                      >
                        Publier le témoignage
                      </button>
                      <button
                        type="button"
                        onClick={() => setTestiTargetId(null)}
                        className="text-xs text-slate-500"
                      >
                        Fermer
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
