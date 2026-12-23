"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaRegistrar() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Falha silenciosa em ambientes que bloqueiam SW
      });
    }

    function onBeforeInstallPrompt(e: Event) {
      try {
        if (window.sessionStorage.getItem("devlearn-pwa-dismissed") === "1") {
          return;
        }
      } catch {
        // ignore
      }
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    };
  }, []);

  if (!deferredPrompt || dismissed) return null;

  async function handleInstall() {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
    } finally {
      setDeferredPrompt(null);
    }
  }

  function handleDismiss() {
    setDismissed(true);
    try {
      window.sessionStorage.setItem("devlearn-pwa-dismissed", "1");
    } catch {
      // ignore
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2.5 rounded-xl border border-ember/45 bg-surface px-3.5 py-2.5 shadow-2xl print:hidden">
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex items-center gap-2 text-xs font-bold text-ink transition hover:text-ember"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ember text-[#100F0E]">
          <Download className="h-3.5 w-3.5" />
        </span>
        <span className="text-left">
          <span className="block leading-tight">Instalar App DevLearn</span>
          <span className="block text-[10px] font-normal text-ink-muted">
            Acesso rápido em tela cheia
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dispensar instalação"
        className="rounded p-1 text-ink-subtle hover:bg-elevated hover:text-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
