"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, ExternalLink, Loader2, Sparkles } from "lucide-react";

export interface CertificateTrackRow {
  trackId: string;
  trackTitle: string;
  totalLessons: number;
  completedLessons: number;
  eligible: boolean;
  certificateCode: string | null;
  issuedAt: string | null;
}

export function CertificatesSection({
  tracks,
  canIssue = false,
}: {
  tracks: CertificateTrackRow[];
  canIssue?: boolean;
}) {
  const router = useRouter();
  const [rows, setRows] = useState<CertificateTrackRow[]>(tracks);
  const propSyncKey = tracks
    .map((t) => `${t.trackId}:${t.completedLessons}:${t.certificateCode ?? ""}`)
    .join("|");
  const [prevSyncKey, setPrevSyncKey] = useState(propSyncKey);
  if (prevSyncKey !== propSyncKey) {
    setPrevSyncKey(propSyncKey);
    setRows(tracks);
  }
  const [issuingId, setIssuingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const visibleRows = canIssue
    ? rows.filter((r) => r.eligible || r.certificateCode)
    : rows.filter((r) => Boolean(r.certificateCode));
  const issuedCount = rows.filter((r) => Boolean(r.certificateCode)).length;

  async function handleIssue(trackId: string) {
    if (issuingId) return;
    setIssuingId(trackId);
    setError(null);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        certificate?: { code: string; issuedAt: string };
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Não foi possível emitir o certificado.");
        return;
      }
      if (data.certificate) {
        const { code, issuedAt } = data.certificate;
        setRows((prev) =>
          prev.map((row) =>
            row.trackId === trackId
              ? { ...row, certificateCode: code, issuedAt }
              : row
          )
        );
        router.refresh();
      }
    } catch {
      setError("Erro de conexão ao emitir certificado.");
    } finally {
      setIssuingId(null);
    }
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-ochre" />
          <h3 className="text-sm font-bold text-ink">Certificados Verificados</h3>
        </div>
        <span className="font-mono text-[11px] text-ink-subtle">
          {issuedCount} {issuedCount === 1 ? "emitido" : "emitidos"}
        </span>
      </div>

      {error && (
        <p className="mb-3 rounded-lg border border-ember/40 bg-ember/10 px-3 py-2 text-xs text-ember">
          {error}
        </p>
      )}

      {visibleRows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-canvas p-5 text-center">
          <p className="text-xs font-semibold text-ink">
            {canIssue
              ? "Nenhum certificado liberado ainda"
              : "Este dev ainda não emitiu certificados"}
          </p>
          {canIssue && (
            <p className="mt-1 text-[11px] text-ink-muted">
              Conclua 100% de qualquer trilha para liberar seu certificado verificável pronto para
              o LinkedIn!
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleRows.map((row) => (
            <div
              key={row.trackId}
              className="flex flex-col justify-between gap-3 rounded-lg border border-ochre/35 bg-canvas p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-ochre">
                    <CheckCircle2 className="h-3 w-3" />
                    {row.certificateCode ? "Emitido" : "100% Concluída"}
                  </span>
                  {row.certificateCode && (
                    <span className="font-mono text-[10px] text-ink-subtle">
                      {row.certificateCode}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm font-bold text-ink">{row.trackTitle}</p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  {row.completedLessons}/{row.totalLessons} lições concluídas
                </p>
              </div>

              {row.certificateCode ? (
                <Link
                  href={`/certificates/${row.certificateCode}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ochre/40 bg-ochre/10 px-3 py-2 text-xs font-semibold text-ochre transition hover:bg-ochre hover:text-[#100F0E]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Ver Certificado / LinkedIn</span>
                </Link>
              ) : canIssue ? (
                <button
                  type="button"
                  disabled={issuingId !== null}
                  onClick={() => handleIssue(row.trackId)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-ochre px-3 py-2 text-xs font-bold text-[#100F0E] transition hover:brightness-110 disabled:opacity-60"
                >
                  {issuingId === row.trackId ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  <span>Emitir Certificado</span>
                </button>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
