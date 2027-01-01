"use client";

import { useEffect, useState } from "react";

export function CountdownTimer({ targetIsoDate }: { targetIsoDate: string }) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
  } | null>(null);

  useEffect(() => {
    const compute = () => {
      const diff = new Date(targetIsoDate).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true,
        });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isExpired: false,
      });
    };

    compute();
    const timer = setInterval(compute, 1000);
    return () => clearInterval(timer);
  }, [targetIsoDate]);

  if (!timeLeft) {
    return null;
  }

  if (timeLeft.isExpired) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 text-xs font-bold text-emerald-800">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        Session en cours • Prochaine session demain 10h00–12h00
      </div>
    );
  }

  const boxes = [
    ...(timeLeft.days > 0 ? [{ label: "Jours", value: timeLeft.days }] : []),
    { label: "Heures", value: timeLeft.hours },
    { label: "Min", value: timeLeft.minutes },
    { label: "Sec", value: timeLeft.seconds },
  ];

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5">
      {boxes.map((b) => (
        <div
          key={b.label}
          className="flex flex-col items-center justify-center min-w-[60px] sm:min-w-[68px] rounded-xl bg-white border border-purple-200 px-3 py-2 shadow-sm"
        >
          <span className="text-xl sm:text-2xl font-black tabular-nums text-[#4c1d95]">
            {String(b.value).padStart(2, "0")}
          </span>
          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
            {b.label}
          </span>
        </div>
      ))}
    </div>
  );
}
