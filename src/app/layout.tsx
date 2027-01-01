import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#4c1d95",
};

export const metadata: Metadata = {
  metadataBase: new URL(ENV.NEXT_PUBLIC_APP_URL),
  title: "Coach Estelle Sidonie Epse NGOM — Masterclass PNL Officielle",
  description:
    "Masterclass PNL en ligne (Zoom & Google Meet) : Vendredi 1er Janvier (20h–22h) et Samedi 2 Janvier (10h–12h). Inscription Orange Money & MTN Mobile Money.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      className={`${plusJakarta.variable} ${playfair.variable} overflow-x-clip`}
    >
      <body className="font-sans min-h-screen w-full max-w-[100vw] overflow-x-clip flex flex-col selection:bg-violet-200 selection:text-violet-950">
        {children}
      </body>
    </html>
  );
}
