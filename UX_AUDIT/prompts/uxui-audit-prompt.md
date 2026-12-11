# Prompt de Auditoria UX/UI — Games-Hub

> **Como usar este prompt:**
> 1. Salve este arquivo (já salvo em `UX_AUDIT/prompts/uxui-audit-prompt.md`).
> 2. Execute o prompt em uma **ferramenta externa** que tenha acesso à base de código, a partir da raiz do projeto (`games-hub/`).
> 3. A ferramenta **não deve modificar nenhum arquivo** — a etapa é exclusivamente de auditoria/diagnóstico.
> 4. O documento de saída deve ser salvo em `UX_AUDIT/GAMES_HUB_UXUI_AUDIT.md`.
> 5. Ao final, **não avance para a implementação** — aguarde aprovação.

---

## Prompt (copiar/colar na ferramenta)

```
# GAMES HUB — UX/UI 01
## Auditoria completa do frontend e diagnóstico para redesign

Estamos iniciando um projeto de modernização completa da experiência UX/UI da aplicação Games Hub.

### 1. Contexto do projeto

O Games Hub é uma plataforma gamer desenvolvida em React + Vite + Tailwind CSS.

A plataforma reúne:
- Notícias do universo dos games.
- Informações e páginas detalhadas de jogos.
- Reviews e avaliações.
- Detonados e guias completos.
- Fórum e comunidade de usuários.
- Perfis de usuários.
- Favoritos e outras funcionalidades relacionadas.

O objetivo é transformar a experiência visual e funcional do frontend em uma plataforma moderna, profissional, intuitiva e responsiva.

### 2. Referência visual e direção criativa

A nova identidade visual deverá seguir o conceito Modern Gaming Editorial + Premium UI.

Diretrizes:
- Identidade principal em azul elétrico e ciano.
- Suporte completo aos temas Dark e Light.
- Dark Mode com superfícies em grafite e azul-marinho profundo.
- Light Mode com superfícies claras, excelente contraste e leitura confortável.
- Tipografia moderna e hierarquia visual consistente.
- Cards sofisticados e organização editorial.
- Imagens de jogos em destaque.
- Navegação intuitiva.
- Microinterações discretas.
- Responsividade completa.

Os mockups visuais fornecidos na etapa de planejamento devem servir como referência estética e conceitual.

### 3. Sua missão nesta etapa

Realize uma auditoria profunda do frontend existente.

Investigue:

**Arquitetura**
- Estrutura de diretórios.
- Organização de páginas e componentes.
- Configuração do React e Vite.
- Configuração e utilização do Tailwind CSS.
- Bibliotecas e dependências existentes.
- Gerenciamento de estado.
- Sistema de rotas.

**Experiência e funcionalidades**
- Todas as rotas públicas.
- Todas as rotas autenticadas.
- Landing page.
- Dashboard.
- Notícias.
- Jogos.
- Reviews.
- Detonados.
- Fórum.
- Perfil.
- Configurações.
- Autenticação.
- Menus, modais, formulários e demais interações.

**Identidade visual atual**
- Paleta de cores.
- Tipografia.
- Espaçamentos.
- Componentes visuais.
- Padrões de cards.
- Navegação.
- Responsividade.
- Consistência visual entre páginas.

**Qualidade técnica**
- Componentes duplicados.
- Problemas de organização.
- Código visualmente acoplado.
- Possíveis problemas de acessibilidade.
- Problemas de responsividade.
- Estados de carregamento, erro e vazio.
- Problemas de manutenção e reutilização.

### 4. Análise das oportunidades de melhoria

Para cada área identificada, apresente:

1. Como funciona atualmente.
2. Problemas encontrados.
3. Oportunidades de melhoria.
4. Proposta de nova experiência UX/UI.
5. Prioridade de implementação.

Classifique as prioridades como:
- Crítica.
- Alta.
- Média.
- Baixa.

### 5. Restrições obrigatórias

IMPORTANTE: esta etapa é exclusivamente de auditoria.

NÃO:
- Modifique arquivos.
- Reescreva componentes.
- Altere rotas.
- Modifique contratos de API.
- Altere autenticação ou autorização.
- Modifique regras de negócio.
- Altere o backend.
- Instale dependências.
- Remova funcionalidades existentes.

Preserve integralmente o funcionamento atual da aplicação.

### 6. Entregável obrigatório

Produza um documento Markdown chamado:

GAMES_HUB_UXUI_AUDIT.md

O documento deverá conter:

1. Resumo executivo.
2. Arquitetura atual do frontend.
3. Inventário completo de páginas e rotas.
4. Inventário de componentes reutilizáveis.
5. Diagnóstico da identidade visual.
6. Diagnóstico de UX e responsividade.
7. Problemas encontrados.
8. Oportunidades de melhoria.
9. Recomendações técnicas.
10. Proposta de arquitetura visual futura.
11. Plano de implementação dividido em fases.
12. Riscos e pontos que exigem atenção.
13. Checklist de preservação das funcionalidades existentes.

Não invente funcionalidades ou rotas. Diferencie claramente o que foi encontrado do que é apenas uma recomendação.

### 7. Relatório final

Ao terminar, apresente:
- Arquivos e diretórios analisados.
- Quantidade de páginas e rotas identificadas.
- Principais problemas encontrados.
- Principais oportunidades de melhoria.
- Recomendações de implementação.
- Confirmação de que nenhum arquivo foi modificado.
- Caminho do documento de auditoria criado.

O resultado deverá ser suficientemente detalhado para orientar todas as próximas fases do redesign.

Não avance para a implementação. Aguarde aprovação.
```

---

## Contrato de saída (para validar a entrega da ferramenta)

| Item | Esperado |
|---|---|
| Pasta de saída | `UX_AUDIT/` (raiz do repositório) |
| Documento de auditoria | `UX_AUDIT/GAMES_HUB_UXUI_AUDIT.md` |
| Arquivos modificados | **Zero** (auditoria somente leitura) |
| Backend tocado | Não |
| Dependências instaladas | Não |
| Próxima etapa | Implementação **só após** aprovação humana do diagnóstico |
