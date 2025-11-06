import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Igraj — Pronađi ekipu za sport u tvom gradu",
  description: "Igraj povezuje sportiste u tvom gradu. Pronađi basket, fudbal, tenis i druge sportske događaje. Bez komplikacija, bez čekanja — samo otvori mapu i igraj!",
  keywords: ["sport", "basket", "fudbal", "tenis", "ekipa", "sportski događaji", "Srbija", "Beograd", "sport app"],
  authors: [{ name: "Igraj Team" }],
  openGraph: {
    title: "Igraj — Pronađi ekipu za sport u tvom gradu",
    description: "Poveži se sa sportistima u blizini. Bez organizovanja, samo igra i dobra ekipa.",
    type: "website",
    locale: "sr_RS",
    siteName: "Igraj App",
  },
  twitter: {
    card: "summary_large_image",
    title: "Igraj — Pronađi ekipu za sport",
    description: "Poveži se sa sportistima u blizini. Bez organizovanja, samo igra i dobra ekipa.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#16a34a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground min-h-screen`}
      >
        {children}
        <Navbar />
      </body>
    </html>
  );
}
