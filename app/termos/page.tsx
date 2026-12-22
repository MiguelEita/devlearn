import Link from "next/link";
import { ShieldCheck, Terminal } from "lucide-react";
import { CREATOR_NAME, DISCORD_INVITE_URL } from "@/lib/site-config";

export const metadata = {
  title: "Termos de Uso",
};

export default function TermosPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <div className="border-b border-line pb-5">
        <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-ember">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Documento Legal</span>
        </div>
        <h1 className="mt-1.5 text-3xl font-bold text-ink">Termos de Uso da DevLearn</h1>
        <p className="mt-1 text-xs text-ink-subtle">
          Última atualização: Dezembro de 2026 • Projeto idealizado e desenvolvido por{" "}
          <strong className="text-ink">{CREATOR_NAME}</strong>
        </p>
      </div>

      <div className="space-y-6 text-sm leading-relaxed text-ink-muted">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">1. Aceitação e Objetivo da Plataforma</h2>
          <p>
            Ao criar uma conta ou utilizar a <strong className="text-ink">DevLearn</strong>, você
            concorda integralmente com estes Termos de Uso. A DevLearn é uma plataforma educacional
            gamificada criada por <strong className="text-ink">{CREATOR_NAME}</strong> para o
            ensino prático de lógica de programação, linguagens de desenvolvimento, desafios
            simulados de ambiente corporativo (Modo Escritório 2D) e aprendizado colaborativo em
            comunidade.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">2. Cadastro, Conta e Segurança</h2>
          <p>
            Você é responsável pela veracidade das informações inseridas no seu perfil (nome,{" "}
            <code className="font-mono text-ink">@username</code>, foto, bio e redes sociais como
            GitHub, LinkedIn e Instagram) e pela confidencialidade das suas credenciais de acesso.
            Não é permitido se passar por outra pessoa, marca ou administrador da plataforma.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">
            3. Conduta na Comunidade e Conteúdo Proibido
          </h2>
          <p>
            Ao publicar mensagens, dúvidas, trechos de código, comentários, fotos de perfil, criar
            grupos de estudo ou participar do servidor oficial no Discord, você concorda em manter
            um ambiente respeitoso e exclusivamente educacional. É estritamente proibido:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              Publicar conteúdo ilícito, discurso de ódio, assédio, discriminação, ameaças,
              pornografia ou material ofensivo;
            </li>
            <li>
              Divulgar spam, golpes, links maliciosos, phishing, pirataria ou códigos destinados a
              prejudicar sistemas de terceiros;
            </li>
            <li>
              Compartilhar dados pessoais sensíveis de terceiros sem consentimento (doxxing);
            </li>
            <li>
              Utilizar a geração de trilhas por arquivo/IA para produzir conteúdo ilegal ou
              abusivo.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">
            4. Moderação, Remoção de Conteúdo e Suspensão de Contas
          </h2>
          <p>
            Para proteger a comunidade, a equipe de administração da DevLearn reserva-se o direito
            de revisar, editar/limpar perfis inadequados, remover publicações, comentários, grupos
            ou trilhas sob demanda e suspender (banir) ou excluir contas que violem estes Termos —
            a qualquer momento e sem aviso prévio em casos graves ou ilícitos.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">
            5. Uso Justo da Gamificação e do Sandbox de Código
          </h2>
          <p>
            É proibido utilizar bots, scripts automatizados ou explorar vulnerabilidades para
            inflar XP, ofensiva ou posição no ranking semanal, bem como tentar escapar do ambiente
            isolado (sandbox) de execução dos chamados do Modo Escritório 2D.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">
            6. Propriedade Intelectual e Conteúdo do Usuário
          </h2>
          <p>
            A marca DevLearn, o layout, os sprites pixel art, os desafios oficiais e o código-fonte
            da plataforma pertencem ao seu criador,{" "}
            <strong className="text-ink">{CREATOR_NAME}</strong>. Os códigos e textos publicados
            por você na Comunidade permanecem de sua autoria, mas você concede à DevLearn licença
            não exclusiva para exibi-los aos demais participantes da plataforma.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">7. Disponibilidade e Alterações</h2>
          <p>
            A DevLearn é um projeto em evolução contínua. Recursos, trilhas, pontuações e regras
            podem ser aprimorados ou atualizados periodicamente. Caso estes Termos sejam
            alterados, a data de atualização no topo da página será renovada.
          </p>
        </section>

        <section className="rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-ink">
            <Terminal className="h-4 w-4 text-ember" />
            <span>Créditos &amp; Contato</span>
          </div>
          <p className="mt-1.5 text-xs text-ink-muted">
            Projeto desenvolvido por <strong className="text-ink">{CREATOR_NAME}</strong>. Para
            dúvidas, sugestões, denúncias ou solicitações sobre sua conta, entre em contato pelo{" "}
            <a
              href={DISCORD_INVITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#8A94FF] underline hover:text-[#AEB6FF]"
            >
              Discord oficial da comunidade DevLearn
            </a>
            .
          </p>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-line-active"
        >
          ← Voltar para a DevLearn
        </Link>
        <Link
          href="/privacidade"
          className="inline-flex rounded-lg border border-line px-4 py-2 text-xs font-medium text-ink-muted hover:border-line-active hover:text-ink"
        >
          Ver Política de Privacidade
        </Link>
      </div>
    </div>
  );
}
