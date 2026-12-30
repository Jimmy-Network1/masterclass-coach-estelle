import {
  Award,
  CheckCircle2,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { buildWhatsAppUrl, FACEBOOK_PAGE_URL } from "@/config/constants";
import { SpeakerHighlight } from "@/domain/enums";

export interface SpeakerPublicView {
  fullName: string;
  title: string;
  headline: string;
  shortBio: string;
  fullBio: string;
  avatarUrl: string;
  yearsExperience: number;
  totalStudentsTrained: number;
  totalEditionsCount: number;
  whatsappNumber: string;
  emailContact: string;
  highlights: SpeakerHighlight[];
}

export function SpeakerBioSection({ speaker }: { speaker: SpeakerPublicView }) {
  const defaultHighlights: SpeakerHighlight[] =
    speaker.highlights && speaker.highlights.length > 0
      ? speaker.highlights
      : [
          { icon: "Award", label: "Spécialité", value: "Experte PNL" },
          {
            icon: "Users",
            label: "Participants formés",
            value: `${speaker.totalStudentsTrained}+`,
          },
          {
            icon: "Sparkles",
            label: "Masterclasses",
            value: `${speaker.totalEditionsCount} éditions`,
          },
          { icon: "Star", label: "Satisfaction", value: "98%" },
        ];

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case "Users":
        return <Users className="w-5 h-5 text-violet-600" />;
      case "Sparkles":
        return <Sparkles className="w-5 h-5 text-fuchsia-500" />;
      case "Star":
        return <Star className="w-5 h-5 text-fuchsia-500" />;
      default:
        return <Award className="w-5 h-5 text-violet-600" />;
    }
  };

  return (
    <section
      id="biographie"
      className="scroll-mt-24 bg-white rounded-3xl border border-violet-100 p-6 sm:p-10 shadow-sm"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5">
          <div className="relative rounded-3xl overflow-hidden aspect-[4/4.3] bg-violet-50 border-2 border-violet-200 shadow-xl shadow-violet-200/50 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={speaker.avatarUrl}
              alt={speaker.fullName}
              className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-violet-950/90 via-violet-900/45 to-transparent p-6 text-white">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-fuchsia-200">
                Votre Coach & Formatrice
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold">
                {speaker.fullName}
              </h3>
              <p className="text-xs text-violet-100">{speaker.title}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="inline-block rounded-full bg-violet-100 text-violet-700 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider mb-3">
              Biographie Officielle
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {speaker.headline}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {defaultHighlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-violet-50/70 border border-violet-100 p-3.5 hover:border-violet-300 transition-colors"
              >
                <div className="mb-1.5">{renderIcon(item.icon)}</div>
                <p className="text-lg sm:text-xl font-black text-violet-900">
                  {item.value}
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-3 text-slate-600 text-sm sm:text-base leading-relaxed">
            <p className="font-semibold text-slate-800">{speaker.shortBio}</p>
            <p>{speaker.fullBio}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="#reserver"
              className="btn-shimmer inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 hover:from-violet-700 hover:to-fuchsia-600 text-white font-extrabold px-5 py-3.5 text-sm shadow-lg shadow-violet-500/25 hover:-translate-y-0.5 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              S&apos;inscrire avec Coach Estelle
            </a>

            {speaker.whatsappNumber && (
              <a
                href={buildWhatsAppUrl(
                  speaker.whatsappNumber,
                  `Bonjour Coach Estelle, j'ai vu votre site Masterclass PNL et j'aimerais poser une question avant de m'inscrire.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-extrabold px-4 py-3 text-xs sm:text-sm transition"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/uploads/brands/whatsapp.png"
                  alt="WhatsApp"
                  className="w-5 h-5 rounded object-contain"
                />
                WhatsApp
              </a>
            )}

            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-50 hover:bg-blue-100 border border-blue-300 text-blue-800 font-extrabold px-4 py-3 text-xs sm:text-sm transition"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/uploads/brands/facebook.png"
                alt="Facebook"
                className="w-5 h-5 rounded-full object-contain"
              />
              Facebook
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
