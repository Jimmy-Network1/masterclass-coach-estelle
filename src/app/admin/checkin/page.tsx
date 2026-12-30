"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  QrCode,
  ShieldAlert,
} from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";

interface ScanResult {
  allowed: boolean;
  reason: string;
  message: string;
  ticketNumber?: string;
  holderFullName?: string;
  holderPhone?: string;
  tierName?: string;
  masterclassTitle?: string;
  checkedInAt?: string | null;
}

export default function AdminCheckInPage() {
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanResult[]>([]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setVerifying(true);
    try {
      const res = await fetch("/api/admin/checkin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      const outcome: ScanResult = await res.json();
      setLastResult(outcome);
      setHistory((prev) => [outcome, ...prev.slice(0, 19)]);
      setCode("");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-violet-50">
      <AdminNav />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="bg-white rounded-3xl border border-violet-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-violet-600 text-violet-400 flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                Contrôle d&apos;Entrée QR Code (Jour J)
              </h1>
              <p className="text-xs text-slate-500">
                Scannez le QR Code (lecteur/caméra) ou tapez le N° de billet (ex:{" "}
                <code>TKT-2026-0001</code>).
              </p>
            </div>
          </div>

          <form onSubmit={handleVerify} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              autoFocus
              required
              placeholder="Scannez le jeton MC1... ou saisissez TKT-2026-XXXX"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="flex-1 rounded-2xl border-2 border-violet-300 px-4 py-3.5 text-sm font-mono focus:border-violet-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={verifying}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-6 py-3.5 text-sm transition"
            >
              {verifying ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Vérifier & Pointer"
              )}
            </button>
          </form>

          {lastResult && (
            <div
              className={`rounded-3xl border-2 p-6 space-y-2 ${
                lastResult.allowed
                  ? "bg-teal-50 border-teal-500 text-teal-950"
                  : lastResult.reason === "ALREADY_USED"
                  ? "bg-violet-50 border-violet-500 text-violet-950"
                  : "bg-red-50 border-red-500 text-red-950"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {lastResult.allowed ? (
                  <CheckCircle2 className="w-7 h-7 text-teal-600 shrink-0" />
                ) : lastResult.reason === "ALREADY_USED" ? (
                  <AlertTriangle className="w-7 h-7 text-violet-600 shrink-0" />
                ) : (
                  <ShieldAlert className="w-7 h-7 text-red-600 shrink-0" />
                )}
                <h2 className="text-lg sm:text-xl font-black">
                  {lastResult.message}
                </h2>
              </div>

              {lastResult.holderFullName && (
                <div className="pl-9 text-sm space-y-0.5">
                  <p>
                    Participant : <strong>{lastResult.holderFullName}</strong> (
                    {lastResult.holderPhone})
                  </p>
                  <p>
                    Formule : <strong>{lastResult.tierName}</strong> • Billet :{" "}
                    <code>{lastResult.ticketNumber}</code>
                  </p>
                  {lastResult.checkedInAt && (
                    <p className="text-xs opacity-80">
                      Horodatage d&apos;entrée :{" "}
                      {new Date(lastResult.checkedInAt).toLocaleString("fr-FR")}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div className="bg-white rounded-3xl border border-violet-200 p-6 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-800">
              Historique des derniers passages ({history.length})
            </h3>
            <div className="divide-y divide-violet-100 text-xs">
              {history.map((h, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between">
                  <div>
                    <strong className="text-slate-900">
                      {h.holderFullName || "Inconnu"}
                    </strong>{" "}
                    <span className="font-mono text-slate-500">
                      ({h.ticketNumber || "-"})
                    </span>
                  </div>
                  <span
                    className={`font-bold ${
                      h.allowed ? "text-teal-700" : "text-red-600"
                    }`}
                  >
                    {h.allowed ? "ENTRÉE VALIDÉE" : h.reason}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
