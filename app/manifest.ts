import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DevLearn — Plataforma Gamificada de Programação",
    short_name: "DevLearn",
    description:
      "Aprenda lógica, Python, JavaScript, HTML/CSS, Git e SQL jogando no Modo Escritório 2D, Arena X1 e Comunidade Dev.",
    start_url: "/",
    display: "standalone",
    background_color: "#100F0E",
    theme_color: "#E05A47",
    orientation: "portrait-primary",
    lang: "pt-BR",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
