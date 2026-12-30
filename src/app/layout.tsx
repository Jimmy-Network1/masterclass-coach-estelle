import type { Metadata } from "next";
import { ENV } from "@/config/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(ENV.NEXT_PUBLIC_APP_URL),
  title: "Coach Estelle Sidonie Epse NGOM — Masterclass PNL Officielle",
  description:
    "Découvrez la date, le programme complet et inscrivez-vous en ligne par Orange Money ou MTN Mobile Money.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col selection:bg-violet-200 selection:text-violet-950">
        {children}
      </body>
    </html>
  );
}
