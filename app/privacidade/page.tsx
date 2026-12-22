import Link from "next/link";
import { CREATOR_NAME } from "@/lib/site-config";

export const metadata = {
  title: "Política de Privacidade",
};

export default function PrivacidadePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <div className="border-b border-line pb-5">
        <p className="font-mono text-xs uppercase tracking-widest text-ember">Legal</p>
        <h1 className="mt-1 text-3xl font-bold text-ink">Política de Privacidade</h1>
        <p className="mt-1 text-xs text-ink-subtle">
          Última atualização: Dezembro de 2026 • Responsável pelo projeto:{" "}
          <strong className="text-ink">{CREATOR_NAME}</strong>
        </p>
      </div>

      <div className="space-y-5 text-sm leading-relaxed text-ink-muted">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">1. Dados coletados</h2>
          <p>
            A DevLearn coleta apenas as informações necessárias para o funcionamento da plataforma
            de ensino gamificado: nome de exibição,{" "}
            <code className="font-mono text-ink">@username</code>, e-mail, foto/avatar escolhido
            (incluindo foto enviada da galeria), bio, links sociais opcionais (GitHub, LinkedIn e
            Instagram), progresso nas lições, chamados concluídos, XP, ofensiva, amizades,
            publicações, comentários e participação em grupos de estudo.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">2. Login com Google (OAuth 2.0)</h2>
          <p>
            Quando você escolhe entrar com sua conta Google, recebemos apenas seu identificador
            único Google, nome, e-mail verificado e foto de perfil pública para criar ou autenticar
            sua conta na DevLearn. Não acessamos contatos, Drive, Gmail ou qualquer outro dado
            privado.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">3. Segurança e Cookies</h2>
          <p>
            Senhas cadastradas diretamente na plataforma são protegidas com hash criptográfico
            salgado (<code className="font-mono text-ink">scrypt</code>). Utilizamos cookies{" "}
            <code className="font-mono text-ink">HttpOnly</code> assinados com expiração de 30 dias
            exclusivamente para manter sua sessão autenticada.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">4. Perfil Público e Visibilidade</h2>
          <p>
            Seu nome, <code className="font-mono text-ink">@username</code>, avatar, bio, redes
            sociais cadastradas, conquistas, publicações e comentários na Comunidade são visíveis
            para outros usuários autenticados da plataforma. Seu endereço de e-mail permanece
            privado (acessível apenas a você e à administração para fins de segurança/moderação).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">5. Seus direitos</h2>
          <p>
            Você pode editar seus dados de perfil, remover foto ou links sociais a qualquer momento
            na página{" "}
            <Link href="/profile" className="text-ember underline">
              Perfil
            </Link>
            , excluir suas próprias publicações/comentários ou solicitar a exclusão definitiva da
            sua conta junto à administração da DevLearn.
          </p>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-4">
        <Link
          href="/"
          className="inline-flex rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-line-active"
        >
          ← Voltar para a DevLearn
        </Link>
        <Link
          href="/termos"
          className="inline-flex rounded-lg border border-line px-4 py-2 text-xs font-medium text-ink-muted hover:border-line-active hover:text-ink"
        >
          Ver Termos de Uso
        </Link>
      </div>
    </div>
  );
}
