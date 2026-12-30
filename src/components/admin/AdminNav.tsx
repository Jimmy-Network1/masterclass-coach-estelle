"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarRange,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  QrCode,
  UserCircle2,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  {
    href: "/admin/masterclasses",
    label: "Masterclasses & Archives",
    icon: CalendarRange,
  },
  { href: "/admin/checkin", label: "Contrôle QR Jour J", icon: QrCode },
  { href: "/admin/profile", label: "Logo, Photo & Bio", icon: UserCircle2 },
  { href: "/admin/settings", label: "Paiement Orange / MTN", icon: CreditCard },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/connexion");
    router.refresh();
  };

  return (
    <header className="bg-gradient-to-r from-violet-700 via-purple-600 to-fuchsia-600 text-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/uploads/logo-esn.jpg"
              alt="Logo"
              className="w-9 h-9 rounded-xl object-cover border border-white/40 bg-white"
            />
            <div>
              <span className="font-extrabold text-sm block leading-none">
                Espace Coach Estelle
              </span>
              <span className="text-[11px] text-violet-100">
                Gestion Masterclasses & Billetterie
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white transition"
            >
              Voir le site public <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-rose-500/40 text-white px-3 py-1.5 text-xs font-bold transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto pb-2.5 -mx-1 px-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-white text-violet-700 shadow-sm"
                    : "text-violet-100 hover:text-white hover:bg-white/10"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
