import type { Metadata, Viewport } from "next";
import { DM_Sans, IBM_Plex_Sans_Arabic, JetBrains_Mono, Manrope } from "next/font/google";
import "katex/dist/katex.min.css";
import "@/styles/tokens.css";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fayd.ai — Comprendre, mémoriser, pratiquer",
  description:
    "Un espace d’étude 2BAC PC et SM : fiches claires, cartes mémoire, exercices guidés et un tuteur patient.",
  icons: {
    icon: [{ url: "/fayd-logo.png", type: "image/png", sizes: "1254x1254" }],
    apple: [{ url: "/fayd-logo.png", type: "image/png", sizes: "1254x1254" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#f7f4ec",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const fontClasses = `${dmSans.variable} ${manrope.variable} ${ibmArabic.variable} ${jetbrainsMono.variable}`;
  return (
    <html lang="fr" className={fontClasses} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
