"use client";

import { Sparkles, Users } from "lucide-react";

export function SeatsProgressBar({
  totalCapacity,
  confirmedSeatsCount,
}: {
  totalCapacity: number;
  confirmedSeatsCount: number;
  dark?: boolean;
}) {
  const remaining = Math.max(0, totalCapacity - confirmedSeatsCount);
  const pct =
    totalCapacity > 0
      ? Math.min(100, Math.round((confirmedSeatsCount / totalCapacity) * 100))
      : 0;
  const isUrgent =
    remaining > 0 && remaining <= Math.max(5, Math.ceil(totalCapacity * 0.3));

  return (
    <div className="rounded-2xl p-4 border bg-violet-50/80 border-violet-200 text-slate-800">
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold mb-2">
        <span className="flex items-center gap-1.5">
          {isUrgent ? (
            <Sparkles className="w-4 h-4 text-fuchsia-500 shrink-0" />
          ) : (
            <Users className="w-4 h-4 text-violet-600 shrink-0" />
          )}
          {remaining === 0 ? (
            <span className="text-rose-600 font-bold">
              Complet — Toutes les places sont prises
            </span>
          ) : (
            <span>
              Plus que{" "}
              <strong className="text-violet-700">
                {remaining} place{remaining > 1 ? "s" : ""}
              </strong>{" "}
              disponible{remaining > 1 ? "s" : ""} sur {totalCapacity}
            </span>
          )}
        </span>
        <span className="text-xs font-bold text-violet-600">
          {pct}% réservé
        </span>
      </div>
      <div className="w-full h-2.5 rounded-full overflow-hidden bg-violet-200/70">
        <div
          className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-violet-500 to-fuchsia-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
