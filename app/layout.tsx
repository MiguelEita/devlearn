import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#100F0E",
};

export const metadata: Metadata = {
  title: {
    default: "DevLearn — Aprenda Programação na Prática",
    template: "%s | DevLearn",
  },
  description:
    "Aprenda Lógica, Python, JavaScript, HTML/CSS, Git e SQL com didática passo a passo, Modo Escritório 2D, Arena X1 e Comunidade Dev.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "DevLearn",
  },
  openGraph: {
    title: "DevLearn — Plataforma Gamificada de Programação",
    description:
      "Trilhas didáticas + Modo Escritório 2D com chamados de empresa, Arena X1, Playground e comunidade dev.",
    type: "website",
    locale: "pt_BR",
    siteName: "DevLearn",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevLearn — Aprenda Programação na Prática",
    description:
      "Resolva chamados reais em um estúdio 2D pixel art e domine programação na prática.",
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
        <PwaRegistrar />
      </body>
    </html>
  );
}
