# MatchBook

> Descubra seu próximo livro favorito com recomendações de Inteligência Artificial e mecânica de *swipe*.

[![Produção](https://img.shields.io/badge/Live-matchbook--br.vercel.app-EA580C)](https://matchbook-br.vercel.app/)
[![CI](https://github.com/LucasLibonatti/MatchBook/actions/workflows/ci.yml/badge.svg)](https://github.com/LucasLibonatti/MatchBook/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](LICENSE)

**Acesse em produção:** [https://matchbook-br.vercel.app/](https://matchbook-br.vercel.app/)

## Sobre o Projeto

O **MatchBook** é uma aplicação web de descoberta literária inspirada em mecânicas de *swipe*. A partir de **3 livros-base** escolhidos pelo leitor, o motor híbrido analisa o perfil temático e estilístico da seleção e entrega obrigatoriamente **10 obras reais únicas** (equilibradas entre os 3 livros e com no máximo 1 obra por autor), percentual de afinidade, sinopses editoriais detalhadas e capas oficiais em alta definição.

### Principais Funcionalidades
- **Onboarding inteligente:** busca combinada (Apple Books + Google Books + acervo curado local) com deduplicação, **histórico estilo Google dos últimos 5 livros escolhidos** (com remoção individual), botão *Surpreenda-me* e layout compacto adaptável a qualquer tamanho de janela. Logo no cabeçalho volta ao início mantendo os livros escolhidos, enquanto *"Trocar 3 Livros"* limpa os slots.
- **Loader animado transparente:** animação vetorial/WebP sem fundo (`public/book-loader.webp`) com **5 frases rotativas** enquanto as recomendações são preparadas.
- **Carregamento progressivo 5 + 5 com garantia de 10 livros:** backend serverless em **Hono** (Vercel Functions) consultando a **Groq API** (`openai/gpt-oss-120b` com `reasoning_effort: low` e fallback `openai/gpt-oss-20b` + auto-descoberta). Entrega os 5 primeiros livros rapidamente e busca os +5 restantes em segundo plano (com completamento automático local se necessário), além de filtros de estilo (*Equilibrado*, *Curtos*, *Clássicos*, *Modernos*, *Joias Ocultas*).
- **Arena de Swipe 60fps & Layout Editorial Responsivo:** gestos fluidos com **Framer Motion**, saída suave (`0.52s`), layout editorial em 2 colunas no desktop e pilha compacta no mobile, botões dedicados, **Desfazer (Undo)** real e atalhos globais de teclado (`←`, `→`, `Z`/`Backspace`, `Espaço`, `Esc`).
- **Capas Validadas em Paralelo:** hidratação independente por livro (sem travar a tela) priorizando capas oficiais HD da **Apple Books** (`400x600`), com fallback paralelo para **Google Books** e **Open Library** (validação anti-placeholder `> 4 KB`) e capas editoriais SVG/CSS geradas proceduralmente (`EditorialCover`).
- **Biblioteca Pessoal com Filtro Customizado:** salve seus matches, busque por título/autor/gênero, ordene via popover customizado com radio buttons (**Maior % Match**, **A a Z**, **Mais Recentes**, **Mais Antigos**) e abra links diretos na Amazon ou Google Books.
- **Design Editorial & Acessibilidade:** nova identidade visual (logo + favicon/apple-touch-icon), modo claro/escuro sincronizado, link direto para o GitHub no cabeçalho, `ErrorBoundary` global e *focus trap* nos modais.

---

## Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Framer Motion, Lucide Icons |
| **Backend Serverless** | Hono em entrypoint único na Vercel (`api/index.ts` + `server/`) |
| **Inteligência Artificial** | Groq API (`openai/gpt-oss-120b` primário com `reasoning_effort: low`, fallback `openai/gpt-oss-20b` + auto-descoberta) executada exclusivamente no servidor |
| **Catálogo & Capas** | Apple Books (iTunes Search) + Google Books API + Open Library API (proxy no servidor com cache TTL + cache local de 30 dias) |
| **Qualidade & CI** | Vitest (10 testes unitários), Oxlint (0 warnings), GitHub Actions CI, `qa-check.ps1` |

---

## Arquitetura

```text
matchBook/
├── api/
│   └── index.ts                 # Entrypoint único Vercel Functions (Hono)
├── public/
│   ├── book-loader.webp         # Animação transparente de carregamento
│   ├── favicon.svg              # Ícone vetorial do site
│   └── apple-touch-icon.png     # Ícone 180x180 para dispositivos Apple
├── server/
│   ├── app.ts                   # Roteador Hono (/api/health, /api/recommendations, /api/books/*)
│   ├── dev.ts                   # Servidor local de desenvolvimento (porta 3001)
│   └── routes/
│       ├── recommendations.ts   # Recomendações Groq + coerência temática + normalização
│       └── books.ts             # Busca rápida e capas paralelas (Apple Books, Google Books, Open Library)
├── src/
│   ├── context/                 # MatchBookContext & matchBookStore (estado global sincronizado)
│   ├── hooks/                   # useMatchBook
│   ├── components/              # Header, Onboarding, SwipeArena, BookCard, MatchesLibrary, EditorialCover, Toast, ErrorBoundary
│   ├── services/                # Clientes HTTP para /api/* + fallback local
│   ├── data/                    # Acervo curado local
│   ├── utils/                   # Persistência localStorage (seeds, histórico 5 recentes, matches, cache de capas)
│   └── __tests__/               # Testes unitários Vitest (recommendations, bookCoverService, storage)
├── .github/workflows/ci.yml     # Pipeline CI (lint + test + build)
└── vercel.json                  # Rewrites de API/SPA + headers CSP/HSTS
```

---

## Como Rodar Localmente

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente:**
   ```bash
   cp .env.example .env
   ```
   Preencha `GROQ_API_KEY` (e opcionalmente `GOOGLE_BOOKS_API_KEY`) no `.env`.

3. **Inicie frontend + API Hono juntos:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - API Hono: `http://localhost:3001/api/health`

4. **Validação completa (Lint + Testes + Build):**
   ```bash
   npm run lint
   npm test
   npm run build
   ```

---

## Deploy na Vercel

Configure as variáveis de ambiente no painel da Vercel (sem prefixo `VITE_`):
- `GROQ_API_KEY`
- `GOOGLE_BOOKS_API_KEY` *(opcional)*

O `vercel.json` já roteia `/api/*` para `api/index.ts` e aplica headers de segurança (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`).

---

## Licença

Distribuído sob a licença **MIT**. Veja [LICENSE](LICENSE) para mais detalhes.
