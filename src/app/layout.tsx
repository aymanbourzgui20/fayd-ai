import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fayd.ai — Comprendre, pas juste répondre",
  description: "Un tuteur patient pour apprendre les maths et la physique-chimie du bac marocain.",
  icons: {
    icon: [{ url: "/fayd-logo.png", type: "image/png", sizes: "1254x1254" }],
    apple: [{ url: "/fayd-logo.png", type: "image/png", sizes: "1254x1254" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
