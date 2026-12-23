"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Printer,
  Terminal,
} from "lucide-react";

interface CertificateViewProps {
  code: string;
  studentName: string;
  studentUsername: string;
  trackTitle: string;
  lessonsCount: number;
  modulesCount: number;
  issuedAtIso: string;
  creatorName: string;
}

export function CertificateViewClient({
  code,
  studentName,
  studentUsername,
  trackTitle,
  lessonsCount,
  modulesCount,
  issuedAtIso,
  creatorName,
}: CertificateViewProps) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const issuedDate = new Date(issuedAtIso);
  const formattedDate = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(issuedDate);

  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "numeric",
  }).formatToParts(issuedDate);
  const issueYear = Number(
    dateParts.find((p) => p.type === "year")?.value ?? issuedDate.getUTCFullYear()
  );
  const issueMonth = Number(
    dateParts.find((p) => p.type === "month")?.value ?? issuedDate.getUTCMonth() + 1
  );

  function getCertificateUrl(): string {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/certificates/${code}`;
    }
    return `https://devlearn-xi.vercel.app/certificates/${code}`;
  }

  async function handleCopyLink() {
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(getCertificateUrl());
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopyFailed(true);
    }
  }

  function handleAddToLinkedIn() {
    const certUrl = getCertificateUrl();
    const params = new URLSearchParams({
      startTask: "CERTIFICATION_NAME",
      name: `${trackTitle} — DevLearn`,
      organizationName: "DevLearn",
      issueYear: String(issueYear),
      issueMonth: String(issueMonth),
      certId: code,
      certUrl,
    });
    window.open(
      `https://www.linkedin.com/profile/add?${params.toString()}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Barra de ações (oculta na impressão PDF) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-medium text-ink-muted transition hover:border-line-active hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Ir para o DevLearn</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-active bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-elevated"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-sage" />
                <span>Link copiado!</span>
              </>
            ) : copyFailed ? (
              <>
                <Copy className="h-3.5 w-3.5 text-ember" />
                <span>Copie a URL da barra</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copiar link de verificação</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleAddToLinkedIn}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0A66C2]/50 bg-[#0A66C2]/15 px-3.5 py-2 text-xs font-semibold text-[#70B5F9] transition hover:bg-[#0A66C2] hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Adicionar ao LinkedIn</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-ochre px-4 py-2 text-xs font-bold text-[#100F0E] transition hover:brightness-110"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Salvar PDF / Imprimir</span>
          </button>
        </div>
      </div>

      {/* Documento do Certificado */}
      <article className="relative overflow-hidden rounded-2xl border-2 border-ochre/60 bg-[#141312] p-8 shadow-2xl sm:p-12 print:border-ochre print:shadow-none">
        {/* Cantos decorativos */}
        <div className="pointer-events-none absolute inset-3 rounded-xl border border-ochre/20" />

        <div className="relative z-10 space-y-8">
          {/* Topo */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-ochre/40 bg-ochre/15 text-ochre">
                <Terminal className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-base font-extrabold tracking-tight text-ink">
                  DevLearn
                </p>
                <p className="font-mono text-[10px] uppercase tracking-widest text-ink-subtle">
                  Plataforma Gamificada de Programação
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-sage/40 bg-sage/10 px-3 py-1 font-mono text-[11px] font-semibold text-sage">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Certificado Verificado</span>
            </div>
          </div>

          {/* Corpo Central */}
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-ochre/40 bg-ochre/10 text-ochre">
              <Award className="h-7 w-7" />
            </div>

            <p className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-ochre">
              Certificado de Conclusão
            </p>

            <p className="text-sm text-ink-muted">Certificamos com distinção que</p>

            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              {studentName}
            </h1>
            <p className="font-mono text-xs text-ink-subtle">@{studentUsername}</p>

            <p className="mx-auto max-w-2xl pt-2 text-sm leading-relaxed text-ink-muted">
              concluiu com êxito <strong className="text-ink">100%</strong> dos módulos e
              desafios práticos da trilha oficial
            </p>

            <div className="mx-auto max-w-xl rounded-xl border border-line-active bg-surface px-6 py-4">
              <p className="text-xl font-bold text-ink sm:text-2xl">{trackTitle}</p>
              <p className="mt-1 font-mono text-xs text-ink-subtle">
                {modulesCount} {modulesCount === 1 ? "módulo" : "módulos"} • {lessonsCount}{" "}
                {lessonsCount === 1 ? "lição prática" : "lições práticas"} concluídas
              </p>
            </div>
          </div>

          {/* Rodapé: Assinatura e Código de Verificação */}
          <div className="grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-3 sm:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                Emitido em
              </p>
              <p className="mt-1 text-xs font-semibold text-ink">{formattedDate}</p>
            </div>

            <div className="text-left sm:text-center">
              <p className="font-mono text-sm font-bold italic text-ochre">{creatorName}</p>
              <div className="mt-1 border-t border-line-active pt-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                  Criador • DevLearn
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle">
                Código de Autenticidade
              </p>
              <p className="mt-1 font-mono text-xs font-bold tracking-wider text-ink">
                {code}
              </p>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
