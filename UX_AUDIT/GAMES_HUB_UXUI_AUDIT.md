# Games Hub — Auditoria UX/UI

**Data:** 2026-12-11  
**Escopo:** frontend existente, sem alteração de contratos, backend, autenticação ou regras de negócio.

## 1. Resumo executivo

O Games Hub já possui uma base funcional ampla: React 18, Vite, Tailwind CSS v4, React Router, internacionalização em português/inglês/espanhol, temas claro/escuro, PWA e páginas para notícias, jogos, detonados, fórum, quiz, batalhas, ranking e autenticação. Os últimos commits conectaram as áreas editoriais e consolidaram o shell global.

O principal débito atual é de consistência visual e de experiência: a maior parte das telas ainda usa classes utilitárias repetidas, superfícies `zinc` e gradientes locais; não existe uma camada documentada de componentes/tokens; estados de carregamento, erro e vazio variam entre páginas; e o shell global ainda pode melhorar navegação por teclado, foco, área de toque e feedback de rota.

**Estratégia recomendada:** consolidar primeiro tokens, estados e shell global; depois evoluir a landing page e as áreas editoriais; por fim revisar fluxos autenticados e estados de dados. A implementação deve preservar rotas, props, serviços, autenticação e contratos da API.

## 2. Arquitetura atual

- `Frontend/src/main.tsx`: bootstrap, `BrowserRouter`, `ThemeProvider`, `AuthProvider`, toasts e PWA.
- `Frontend/src/App.tsx`: rotas e shell principal.
- `Frontend/src/pages/`: telas por domínio.
- `Frontend/src/components/`: `Navbar`, `ErrorBoundary`, `MarkdownBody`, proteção de rota, controles de tema/PWA.
- `Frontend/src/services/`: clientes HTTP, auth, notícias, jogos, fórum, quiz, batalhas, ranking e detonados.
- `Frontend/src/contexts/`: autenticação e tema.
- `Frontend/src/i18n/`: pt/en/es.
- `Frontend/src/index.css`: Tailwind v4, variante dark, tokens CSS básicos, animações e scrollbar.

Não foi identificado estado global adicional além dos contextos. Os serviços são a fronteira de comunicação com o backend.

## 3. Inventário de rotas confirmado

| Rota | Tela | Estado |
|---|---|---|
| `/` | Home | pública |
| `/detonados` | lista de detonados | pública/fallback estático |
| `/detonados/:slug` | detalhe do detonado | pública |
| `/login` | login | pública |
| `/register` | registro | pública |
| `/profile` | perfil | protegida por fluxo de auth |
| `/quiz` | home do quiz | pública |
| `/quiz/play` | execução do quiz | pública |
| `/battles` | lobby de batalhas | pública/auth conforme ação |
| `/battles/room/:code` | sala de batalha | pública/auth conforme ação |
| `/ranking` | ranking | pública |
| `/news` | lista de notícias | pública |
| `/news/:slug` | detalhe de notícia | pública |
| `/games` | lista de jogos | pública |
| `/games/:slug` | detalhe de jogo | pública |
| `/forum` | fórum | pública |
| `/forum/thread/:slug` | thread | pública/auth conforme ação |
| `/forum/:slug` | categoria/fórum | pública |
| `*` | 404 | pública |

## 4. Componentes reutilizáveis confirmados

- `Navbar`: navegação desktop/mobile, busca, menu de usuário, tema e idioma.
- `ThemeLanguageControls`: alternância de tema e idioma.
- `PwaControls`: atualização/instalação/offline.
- `ProtectedRoute`: proteção de áreas autenticadas.
- `ErrorBoundary`: fallback para erros de renderização.
- `MarkdownBody`: renderização de conteúdo Markdown/GFM.
- Contextos `ThemeContext` e `AuthContext`.

As páginas possuem blocos reutilizáveis locais, mas ainda não há biblioteca base explícita para botão, card, badge, skeleton, empty state, alertas ou breadcrumbs.

## 5. Diagnóstico visual

### Pontos fortes

- Identidade azul/ciano já aparece em CTA, logo e estados ativos.
- Dark mode baseado em classe já está funcional e persistido.
- Existe suporte a light mode, PWA, responsividade inicial e `prefers-reduced-motion`.
- A navegação possui busca, idioma e menu de usuário.
- A Home já apresenta os módulos principais como atalhos.

### Problemas

1. Tokens são poucos e não cobrem superfície elevada, texto secundário, foco, sucesso, aviso e erro.
2. Classes `zinc`, bordas e gradientes são repetidas em muitas páginas, dificultando evolução consistente.
3. A hierarquia de cards e estados de interação não é documentada.
4. O sistema de tipografia depende de fontes do sistema sem escala tipográfica explícita.
5. O feedback de foco e a área mínima de toque não são uniformes.
6. O tema de `ToastContainer` está fixo em dark no bootstrap.
7. O menu de idioma/usuário não possui fechamento global ao clicar fora ou pressionar Escape.
8. A navegação não marca visualmente a rota ativa.
9. A busca da navbar sempre direciona para detonados, mesmo quando a intenção pode ser conteúdo editorial geral.

## 6. Diagnóstico de UX, acessibilidade e responsividade

- A estrutura responsiva utiliza breakpoints Tailwind e menu mobile, mas a cobertura deve ser validada em 320/375/480/768/1024 px.
- Há `aria-label` em controles principais, porém faltam padrões uniformes de `aria-live` para carregamento, erro e sucesso.
- Botões compactos de tema/idioma têm 32px, abaixo do alvo recomendado de 44px para toque.
- O botão mobile usa ícones pouco semânticos para abrir/fechar; deve usar rótulo e ícones consistentes.
- Estados vazios, skeletons e erros precisam de componentes e linguagem visual comuns.
- O conteúdo editorial precisa priorizar largura de leitura, metadados e ações secundárias sem excesso de bordas.

## 7. Oportunidades e prioridades

### Críticas

- Garantir foco visível, contraste e navegação por teclado no shell global.
- Evitar tema de toast fixo em dark.
- Padronizar estados de carregamento, erro e vazio sem alterar fluxos.

### Altas

- Criar tokens de design documentados e aplicá-los ao CSS global.
- Modernizar navbar com rota ativa, áreas de toque adequadas e menu acessível.
- Consolidar superfícies, botões, cards e campos em padrões reutilizáveis.
- Revisar Home, notícias, jogos, fórum e detonados com hierarquia editorial.

### Médias

- Melhorar breadcrumbs, paginação e filtros onde já existirem.
- Adicionar skeletons específicos por domínio.
- Validar breakpoints e overflow em telas pequenas.
- Revisar microinterações respeitando redução de movimento.

### Baixas

- Refinar ilustrações, imagens hero e metadados SEO por página.
- Avaliar carregamento de fonte externa somente após medir desempenho.

## 8. Arquitetura visual recomendada

- Tokens CSS semânticos em `index.css`, com valores para light/dark.
- Primitivas pequenas e compatíveis com a arquitetura atual: `Button`, `Card`, `Badge`, `Field`, `Skeleton`, `EmptyState`, `PageHeader`.
- Shell com navbar pública, conteúdo com largura controlada e footer consistente.
- Padrões editoriais: hero, card de conteúdo, metadados, ações e leitura.
- Estados de foco com `:focus-visible`, estados disabled e feedback via `aria-live`.
- Uso moderado de gradientes apenas em ações/branding; superfícies predominantemente sólidas.

## 9. Plano de implementação

1. **Fundação:** tokens, tipografia, foco, motion, scrollbar e documentação do design system.
2. **Shell:** navbar, menu mobile, tema/idioma, toasts, footer e estados globais.
3. **Landing/Home:** hierarquia de hero e módulos, sem alterar rotas.
4. **Editorial:** notícias, jogos, detonados e fórum.
5. **Interatividade:** quiz, batalhas, ranking e perfil.
6. **Qualidade:** testes, typecheck, lint, build, acessibilidade e revisão visual em larguras críticas.

## 10. Riscos e atenção

- Não substituir contratos dos serviços nem nomes de rotas.
- Não introduzir dependências sem necessidade.
- Não remover fallback estático dos detonados.
- Evitar mudanças que quebrem classes usadas em testes.
- Validar PWA e base `/games-hub/` após alterações no shell.

## 11. Checklist de preservação

- [x] Backend não alterado nesta auditoria.
- [x] Rotas inventariadas a partir de `App.tsx`.
- [x] Auth e contextos preservados.
- [x] Serviços e contratos fora do escopo visual.
- [x] Fallback estático dos detonados preservado.
- [ ] Validar build, lint e testes após a fase de implementação.
- [ ] Validar light/dark e navegação por teclado no navegador.

## 12. Próxima etapa

Implementar a fundação do design system e do shell global conforme `prompts/02-design-system.md`, sem avançar ainda para uma nova landing page ou alterar regras funcionais.
