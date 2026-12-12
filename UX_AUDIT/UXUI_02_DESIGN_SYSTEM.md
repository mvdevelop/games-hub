# UX/UI 02 — Design System e modernização visual

**Data:** 2026-12-11  
**Escopo concluído:** fundação visual compatível com o frontend existente. Nenhuma rota, API, backend, autenticação ou regra de negócio foi alterada.

## Decisões

- Mantida a variante dark baseada em classe e a persistência existente em `ThemeContext`.
- Adotados tokens semânticos CSS/Tailwind para fundo, superfície, superfície elevada, borda, texto, texto secundário, primário e estados.
- Azul elétrico (`#168BFA`) é a ação primária; ciano (`#22D3EE`) é usado para foco e destaque.
- Dark mode usa superfícies azul-marinho/grafite; light mode usa branco e cinzas frios.
- Foco visível foi padronizado para teclado e movimento reduzido já existente foi preservado.

## Tokens implementados

Os tokens estão em `Frontend/src/index.css`, dentro de `@theme` e nas variáveis de `:root`/`.dark`:

- `gh-bg`, `gh-bg-deep`
- `gh-surface`, `gh-surface-raised`
- `gh-border`
- `gh-text`, `gh-text-muted`
- `gh-primary`, `gh-primary-hover`, `gh-primary-muted`
- `gh-danger`
- `gh-md`, `gh-lg`
- `gh-card`

## Componentes base

Criado `Frontend/src/components/ui.tsx` com primitivas pequenas e sem dependências novas:

- `Button`: variantes primary, secondary, ghost e danger, foco, disabled e área mínima de toque.
- `Card`: superfície e borda semânticas.
- `Badge`: indicador de status/categoria.
- `Skeleton`: indicador de carregamento.
- `EmptyState`: estado vazio com ação opcional.

Os componentes são aditivos e não substituem chamadas existentes, preservando compatibilidade para adoção gradual nas próximas fases.

## Shell e acessibilidade

- `ToastContainer` deixou de ficar fixo em tema dark, usando `colored` para funcionar nos dois temas.
- Foco global `:focus-visible` foi incluído em controles interativos.
- Mantida a regra de `prefers-reduced-motion`.
- Mantidos PWA, BrowserRouter, autenticação, i18n e rotas atuais.

## Arquivos modificados

- `Frontend/src/index.css`
- `Frontend/src/main.tsx`
- `Frontend/src/components/ui.tsx` (novo)
- `UX_AUDIT/GAMES_HUB_UXUI_AUDIT.md` (documentação da fase 01)

## Adaptações ao plano

A arquitetura real usa Tailwind CSS v4 via `@tailwindcss/vite`, portanto os tokens foram definidos com `@theme` e variáveis CSS, em vez de migrar para configuração extensa ou biblioteca externa. Não foram instaladas dependências.

A adoção das primitivas nas páginas de domínio ficou preparada para a próxima fase; esta etapa não redesenha a Landing Page, conforme o prompt.

## Validação pendente

Executar no diretório `Frontend`:

```bash
npm run typecheck
npm run lint
npm test -- --run
npm run build
```

Também devem ser feitas validações manuais em light/dark, teclado e larguras móveis antes da aprovação da próxima fase.

## Pendências para a próxima fase

1. Aplicar `Button`, `Card`, `Badge`, `Skeleton` e `EmptyState` às páginas sem alterar seus fluxos.
2. Adicionar rota ativa e fechamento por Escape/click-outside aos menus da navbar.
3. Modernizar a Home/Landing Page somente após aprovação desta fundação.
4. Revisar estados de erro, vazio e carregamento por módulo.
