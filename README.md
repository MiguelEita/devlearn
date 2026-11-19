# DevLearn

Plataforma web gamificada de ensino de programação com **Modo Escritório 2D Pixel Art (Chamados de Empresa)**, **Trilhas Interativas**, **Gerador de Trilhas com IA (OpenRouter)**, **Ranking Semanal & Duelo com Amigos**, **Comunidade com Grupos de Estudo** e **Customização de Perfil**.

## Stack

- **Next.js 16 (App Router + Cache Components)** com TypeScript e Tailwind CSS v4
- **PostgreSQL** via Docker Compose
- **Prisma v6** (`@/lib/prisma`)
- **OpenRouter API** para geração de trilhas sob demanda

## Funcionalidades

- **Modo Escritório 2D (`/office`)**: NPCs pixelizados (PM, Designer, Tech Lead, QA e CTO) caminham até a sua mesa com balão de fala RPG solicitando chamados reais de mercado (Júnior `+50 XP`, Pleno `+100 XP`, Sênior `+180 XP`), editor de código, testes locais, simulador ao vivo da feature e deploy em produção.
- **Trilhas Gamificadas (`/`, `/lesson/[id]`)**: teoria com blocos de código destacados, desafios interativos, sistema de XP, ofensiva (`streak`) e vidas (`lives`).
- **Gerador de Trilhas com IA (`/api/tracks/generate`)**: gera módulos, teoria e desafios em JSON via OpenRouter e persiste no PostgreSQL.
- **Ranking Semanal & Amigos (`/leaderboard`)**: liga semanal dinâmica, pódio Top 3, adição de amigos por `@username` e duelo direto entre amigos.
- **Comunidade & Grupos (`/community`)**: feed com snippets de código com syntax highlighting, comentários, criação de grupos, lista de membros e convite de pessoas.
- **Perfil & Customização (`/profile`)**: customização de nome, `@username`, título, bio, cores e ícones de avatar (ou URL de foto), criação de novos perfis e busca de amigos.
- **Busca Global (`Ctrl+K`)**: busca em tempo real por pessoas (com botão de adicionar amigo), grupos e trilhas.

## Como rodar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Copie o arquivo de variáveis de ambiente e configure sua chave do OpenRouter (opcional para gerar trilhas com IA):
   ```bash
   cp .env.example .env
   ```
3. Suba o PostgreSQL com Docker:
   ```bash
   docker compose up -d
   ```
4. Sincronize o schema e popule o banco de dados:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
5. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3000`.
