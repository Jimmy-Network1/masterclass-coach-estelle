import { Award, CheckCircle2, Sparkles, Star, Users } from "lucide-react";
import { FACEBOOK_PAGE_URL } from "@/config/constants";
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
        return <Users className="w-4 h-4 text-[#5b21b6]" />;
      case "Sparkles":
        return <Sparkles className="w-4 h-4 text-[#5b21b6]" />;
      case "Star":
        return <Star className="w-4 h-4 text-[#5b21b6]" />;
      default:
        return <Award className="w-4 h-4 text-[#5b21b6]" />;
    }
  };

  return (
    <section
      id="biographie"
      className="scroll-mt-20 bg-white rounded-3xl border border-purple-100 p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div className="space-y-2 max-w-3xl">
        <span className="inline-block rounded-full bg-purple-100 text-[#4c1d95] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider">
          À propos de la Coach
        </span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
          {speaker.fullName} — {speaker.title}
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          {speaker.shortBio}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {defaultHighlights.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-[#f7f6fb] border border-purple-100 p-3.5"
          >
            <div className="mb-1.5">{renderIcon(item.icon)}</div>
            <p className="text-base sm:text-lg font-black text-[#4c1d95]">
              {item.value}
            </p>
            <p className="text-xs text-slate-500 font-medium">{item.label}</p>
          </div>
        ))}
      </div>

      <p className="text-sm text-slate-600 leading-relaxed">{speaker.fullBio}</p>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <a
          href="#reserver"
          className="inline-flex items-center gap-2 rounded-xl bg-[#5b21b6] hover:bg-[#4c1d95] text-white font-bold px-5 py-2.5 text-xs sm:text-sm transition"
        >
          <CheckCircle2 className="w-4 h-4" />
          Réserver ma place
        </a>

        <a
          href={FACEBOOK_PAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-bold px-4 py-2.5 text-xs sm:text-sm transition"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/uploads/brands/facebook.png"
            alt="Facebook"
            className="w-4 h-4 rounded-full object-contain"
          />
          Page Facebook officielle
        </a>
      </div>
    </section>
  );
}
