import Link from "next/link";

export const metadata = {
  title: "Política de Privacidade",
};

export default function PrivacidadePage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 py-4">
      <div className="border-b border-line pb-5">
        <p className="font-mono text-xs uppercase tracking-widest text-ember">Legal</p>
        <h1 className="mt-1 text-3xl font-bold text-ink">Política de Privacidade</h1>
        <p className="mt-1 text-xs text-ink-subtle">Última atualização: Dezembro de 2026</p>
      </div>

      <div className="space-y-5 text-sm leading-relaxed text-ink-muted">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">1. Dados coletados</h2>
          <p>
            A DevLearn coleta apenas as informações necessárias para o funcionamento da plataforma
            de ensino gamificado: nome de exibição, @username, e-mail, foto/avatar escolhido,
            progresso nas lições, chamados concluídos, XP, ofensiva, amizades, publicações e
            participação em grupos de estudo.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">2. Login com Google (OAuth 2.0)</h2>
          <p>
            Quando você escolhe entrar com sua conta Google, recebemos apenas seu identificador
            único Google, nome, e-mail e foto de perfil pública para criar ou autenticar sua conta
            na DevLearn. Não acessamos contatos, Drive, Gmail ou qualquer outro dado privado.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">3. Segurança e Cookies</h2>
          <p>
            Senhas cadastradas diretamente na plataforma são protegidas com hash criptográfico
            salgado (<code className="font-mono text-ink">scrypt</code>). Utilizamos cookies{" "}
            <code className="font-mono text-ink">HttpOnly</code> assinados exclusivamente para manter
            sua sessão autenticada.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-ink">4. Seus direitos</h2>
          <p>
            Você pode editar seus dados de perfil a qualquer momento na página{" "}
            <Link href="/profile" className="text-ember underline">
              Perfil
            </Link>{" "}
            ou solicitar a exclusão da sua conta junto à administração da plataforma.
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
