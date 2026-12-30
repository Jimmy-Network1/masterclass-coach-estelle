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
      <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-4 py-1.5 text-sm font-bold text-teal-700">
        Direct en cours ou imminent
      </div>
    );
  }

  const boxes = [
    { label: "Jours", value: timeLeft.days },
    { label: "Heures", value: timeLeft.hours },
    { label: "Min", value: timeLeft.minutes },
    { label: "Sec", value: timeLeft.seconds },
  ];

  return (
    <div className="flex items-center gap-2.5 sm:gap-3">
      {boxes.map((b) => (
        <div
          key={b.label}
          className="flex flex-col items-center justify-center min-w-[62px] sm:min-w-[72px] rounded-2xl bg-white border border-violet-200/90 px-3 py-2.5 shadow-sm shadow-violet-200/50"
        >
          <span className="text-xl sm:text-2xl font-black tabular-nums bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
            {String(b.value).padStart(2, "0")}
          </span>
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider font-bold text-violet-500">
            {b.label}
          </span>
        </div>
      ))}
    </div>
  );
}
