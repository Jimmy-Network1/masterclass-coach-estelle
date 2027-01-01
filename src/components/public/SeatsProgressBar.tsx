"use client";

import { Users } from "lucide-react";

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

  return (
    <div className="rounded-xl p-3.5 border bg-[#f5f3fa] border-purple-200/80 text-slate-800">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-2">
        <span className="flex items-center gap-1.5 min-w-0">
          <Users className="w-4 h-4 text-[#5b21b6] shrink-0" />
          {remaining === 0 ? (
            <span className="text-rose-700 font-bold">
              Complet — Liste d&apos;attente ouverte
            </span>
          ) : (
            <span className="truncate">
              <strong className="text-[#4c1d95]">
                {remaining} places restantes
              </strong>{" "}
              sur {totalCapacity}
            </span>
          )}
        </span>
        <span className="text-xs font-bold text-[#5b21b6] shrink-0">
          {pct}%
        </span>
      </div>
      <div className="w-full h-2 rounded-full overflow-hidden bg-purple-200/70">
        <div
          className="h-full rounded-full transition-all duration-500 bg-[#5b21b6]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
