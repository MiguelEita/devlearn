import Link from "next/link";

export const metadata = {
  title: "Termos de Uso — DevLearn",
};

export default function TermosPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <div className="border-b border-line pb-5">
        <p className="font-mono text-xs uppercase tracking-widest text-ember">Legal</p>
        <h1 className="mt-1 text-3xl font-bold text-ink">Termos de Uso</h1>
        <p className="mt-1 text-xs text-ink-subtle">Última atualização: Dezembro de 2026</p>
      </div>

      <div className="space-y-5 text-sm leading-relaxed text-ink-muted">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">1. Objetivo da Plataforma</h2>
          <p>
            A DevLearn é uma plataforma educacional gamificada para prática de lógica de
            programação, linguagens e desafios simulados de mercado de trabalho.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">2. Conduta na Comunidade</h2>
          <p>
            Ao publicar códigos, comentários ou criar grupos de estudo, você concorda em manter um
            ambiente respeitoso, colaborativo e livre de spam, conteúdo ofensivo ou códigos
            maliciosos.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">3. Uso Justo</h2>
          <p>
            É proibido tentar burlar o sistema de pontuação, ranking semanal ou o ambiente isolado
            de execução de desafios.
          </p>
        </section>
      </div>

      <div className="pt-4">
        <Link
          href="/"
          className="inline-flex rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-line-active"
        >
          ← Voltar para a DevLearn
        </Link>
      </div>
    </div>
  );
}
