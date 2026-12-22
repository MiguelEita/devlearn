import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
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
  title: {
    default: "DevLearn — Aprenda Programação na Prática",
    template: "%s | DevLearn",
  },
  description:
    "Aprenda Lógica, Python e JavaScript com didática passo a passo, resolva chamados reais no Modo Escritório 2D pixel art, dispute o ranking semanal e estude em grupos.",
  openGraph: {
    title: "DevLearn — Plataforma Gamificada de Programação",
    description:
      "Trilhas didáticas de Lógica, Python e JavaScript + Modo Escritório 2D com chamados de empresa e comunidade dev.",
    type: "website",
    locale: "pt_BR",
    siteName: "DevLearn",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevLearn — Aprenda Programação na Prática",
    description:
      "Resolva chamados reais em um estúdio 2D pixel art e domine Lógica, Python e JavaScript.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-canvas text-ink selection:bg-ember/25 selection:text-ink">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
