import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import { ENV } from "@/config/env";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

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
    <html lang="fr" className={`${plusJakarta.variable} ${playfair.variable}`}>
      <body className="font-sans min-h-screen flex flex-col selection:bg-violet-200 selection:text-violet-950">
        {children}
      </body>
    </html>
  );
}
