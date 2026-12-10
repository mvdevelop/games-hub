# 🎮 Games-Hub

Plataforma web **multiplataforma** do mundo dos games: notícias, histórias e detonados completos (com PDF e checklist interativo de 100%), fórum, quiz, **batalhas 1v1 ao vivo** estilo "Show do Milhão" e ranking global com XP/badges — instalável como PWA.

## 📁 Estrutura do projeto

```
.
├── Frontend/          # React 18 + Vite 5 + TypeScript (strict) + Tailwind v4
│   ├── public/        # Assets estáticos (games-content: detonados, PDFs, imagens)
│   └── src/
│       ├── pages/     # Rotas de nível (Home, detonados, quiz, batalhas...)
│       ├── components/
│       ├── services/  # Cliente HTTP (axios + interceptors), services por módulo
│       ├── utils/     # Markdown (GFM + checklist persistido), gamificação
│       └── types/     # Tipos centralizados
├── Backend/           # Node.js + TypeScript + Express (MVC) + Socket.io + MongoDB (Mongoose)
│   ├── src/
│   │   ├── models/    # User, Game, News, Walkthrough, Thread, QuizQuestion, BattleRoom...
│   │   ├── services/  # Lógica de negócio pura (pontuamento de batalhas/quiz é testável)
│   │   ├── controllers/
│   │   ├── routes/    # /api/v1/*
│   │   ├── sockets/   # Namespace /ws — sala de batalha ao vivo
│   │   └── scripts/   # seed (idempotente), import MVPDB, gerador de PDF
│   ├── tests/         # Vitest
│   └── docs/adr/      # Decisões de arquitetura
└── README.md          # Este arquivo
```

> A raiz é **rigorosamente** `Frontend/ + Backend/ + README.md` (com `LICENSE`, `CONTRIBUTING` e `.github/` de apoio). Não há outro diretório `main` nem branch paralela — o trabalho acontece em `main`.

## 🚀 Rodando localmente

### Pré-requisitos
- Node 20+
- MongoDB Atlas (ou local) — crie um cluster M0 gratuito e use a URI em `Backend/.env`
- Opcional: chave **MVPDB** para importar jogos reais (`Backend/.env`)

### Backend
```bash
cd Backend
cp .env.example .env       # preencha MONGODB_URI e os segredos JWT
npm install
npm run seed               # usuários demo, jogos, notícias, detonados, banco de quiz
npm run dev                # API em http://localhost:3000, WS em /ws
npm test                   # testes (pontuação de batalhas/quiz, máquina de estados)
```

Credenciais demo do seed: `admin@gameshub.dev` / `player_a@gameshub.dev` / `player_b@gameshub.dev` ... — senha `Demo1234!`.

### Frontend
```bash
cd Frontend
cp .env.example .env       # vazio em dev → proxy do Vite → localhost:3000
npm install
npm run dev                # http://localhost:5173
```

### Detonados (já prontos, sem banco)
Os guias em `Frontend/public/games-content/naruto/nun0{1,2}-ps2/` (markdown + imagens + **PDF gerado** com `npm --prefix Backend run pdf`) são renderizados no frontend via fallback estático — o site mostra conteúdo mesmo com o backend desligado. Rode:

```bash
cd Frontend && npm run dev
# → http://localhost:5173/detonados
```

## 🧩 Módulos

| Módulo | Status | Descrição |
|---|---|---|
| Detonados | ✅ pronto | Lista + detalhe: hero, TOC, tabelas GFM, checklist 100% com progresso salvo em `localStorage`, download do PDF |
| Auth | ✅ pronto | Registro/login JWT (access + refresh rotativo), perfil público |
| Notícias / Games / Fórum | 🔄 em construção | Rotas e API prontos; páginas a ligar |
| Quiz (+ diário) | 🔄 em construção | Banco de perguntas, runner com timer, XP por dificuldade, desafio diário 1x/dia |
| Batalhas 1v1 | 🔄 em construção | Matchmaking, escada R$1.000→R$1.000.000, vidas (50:50/passar), Socket.io com ticks de servidor |
| Ranking & Perfis | 🔄 em construção | Leaderboard por estação, níveis, badges, histórico |

## 🎨 Diretrizes de UX/UI (plano de referência)

- **Paleta**: `#FF4081` (vermelho Naruto) / `#00E5FF` (neon ciano), fundo `#121212`/`#0f0f1a`, texto branco
- **Tipografia**: Inter/Poppins 600–700 (headings), Roboto/Open Sans 400–500 (body)
- **Componentes**: `GameGuideCard`, `StoryProgressBar`, `ControlsOverlay`, `ShaderCacheSpinner`
- **Acessibilidade (WCAG 2.1 AA)**: `aria-label` em botões, contraste ≥ 4.5:1, `aria-live="polite"` no progresso, `role="checkbox"` nas checklists, `prefers-reduced-motion` respeitado, alvos ≥ 44px
- **Performance**: `React.lazy` + `Suspense` por módulo, imagens lazy, critical-path leve
- **Responsivo**: 480 (1 coluna) / 768 (2) / 1024+ (3–4)
- **SEO por página**: title < 60, description ≤ 160, Open Graph, canonical, JSON-LD `Article`

## 🔒 Segurança (resumo)

- Secretas **nunca** no cliente: JWT access em memória, refresh hashado no Mongo (rotação, máx. 3 sessões)
- Servidor é a fonte de verdade das batalhas (o cliente nunca calcula prêmio/timer)
- Rate limiting por IP, validação zod, erros traduzidos (sem stack trace em produção)
- CI: typecheck, lint, testes + coverage, `npm audit`, CodeQL e Semgrep

## 📜 Licença

MIT — veja [LICENSE](LICENSE).

**Créditos**: dados de jogos importados de [MVPDB](https://api.md4.gp) (quando a chave está configurada).
