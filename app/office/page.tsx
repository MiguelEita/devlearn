import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { OfficeModeClient } from "@/components/OfficeModeClient";

const COLOR_HEX_MAP: Record<string, string> = {
  ember: "#E05A47",
  emerald: "#5CB88A",
  amber: "#D9A05B",
  sky: "#6C9EF8",
  violet: "#A78BFA",
  rose: "#D96B83",
  cyan: "#8FA6AD",
};

async function OfficeContent() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="rounded-xl border border-ochre/30 bg-ochre/10 p-6 text-center text-sm text-ochre">
        Execute <code>npm run db:seed</code> para iniciar sua carreira na DevLearn Studio.
      </div>
    );
  }

  const completions = await prisma.ticketCompletion.findMany({
    where: { userId: user.id },
    select: { ticketCode: true },
  });

  return (
    <OfficeModeClient
      initialUser={{
        name: user.name || user.username,
        xp: user.xp,
        weeklyXp: user.weeklyXp,
        streak: user.streak,
        lives: user.lives,
        maxLives: user.maxLives,
        avatarColorHex: COLOR_HEX_MAP[user.avatarColor] ?? "#5CB88A",
      }}
      initialCompletedCodes={completions.map((c) => c.ticketCode)}
    />
  );
}

function OfficeSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl border border-line bg-surface" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-xl border border-line bg-surface" />
      <div className="h-96 animate-pulse rounded-xl border border-line bg-surface" />
    </div>
  );
}

export default function OfficePage() {
  return (
    <div className="space-y-6">
      <section className="border-b border-line pb-5">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-ember">
          Modo Empresa • Simulador de Chamados
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-ink">
          Escritório DevLearn Studio
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Receba tickets reais na sua mesa, implemente filtros, botões e regras de negócio no
          código, teste ao vivo e faça deploy em produção para subir de cargo.
        </p>
      </section>

      <Suspense fallback={<OfficeSkeleton />}>
        <OfficeContent />
      </Suspense>
    </div>
  );
}
