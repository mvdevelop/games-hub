# Prompt 02 — GAMES HUB UX/UI 02: Design System e modernização visual

> Etapa de **implementação do Design System** (base visual + tokens + componentes
> base + shell global). Requer a leitura prévia de
> `UX_AUDIT/GAMES_HUB_UXUI_AUDIT.md` (etapa 01). Não alterar contratos de API,
> backend, auth, regras de negócio, rotas nem fluxos. Não avançar para a
> Landing Page — aguardar aprovação. Entregável de documentação:
> `UX_AUDIT/UXUI_02_DESIGN_SYSTEM.md`.

## Texto do prompt

```
# GAMES HUB — UX/UI 02
## Construção do Design System e modernização da identidade visual

Atue como um Senior UI/UX Designer e Senior Frontend Engineer especializado em React, Vite e Tailwind CSS.

Sua missão é estabelecer a nova identidade visual do Games Hub, criando uma base de design consistente, reutilizável e preparada para todas as páginas da aplicação.

IMPORTANTE: antes de iniciar, leia o documento `UX_AUDIT/GAMES_HUB_UXUI_AUDIT.md` e inspecione novamente os arquivos relevantes do projeto.

Considere as decisões aprovadas na auditoria. Não presuma que os nomes de diretórios, componentes ou arquivos sejam iguais aos exemplos deste prompt.

## 1. OBJETIVO

Construir uma identidade visual profissional baseada no conceito:

Modern Gaming Editorial + Premium Dashboard.

A identidade deverá funcionar de maneira consistente em toda a plataforma, incluindo páginas públicas e autenticadas.

## 2. DIREÇÃO VISUAL

Paleta principal:
- Azul elétrico como cor primária.
- Ciano como cor de destaque secundária.
- Grafite e azul-marinho no tema escuro.
- Branco e cinzas frios no tema claro.

Referências aproximadas de cores:

Azul primário: #168BFA
Azul profundo: #0B1220
Azul de superfície: #17243A
Ciano: #22D3EE
Texto escuro: #111827
Texto secundário: #64748B
Superfície clara: #FFFFFF
Fundo claro: #F1F5F9

Esses valores são referências iniciais. Ajuste tons, contraste e variações quando necessário para obter uma identidade visual harmoniosa e acessível.

## 3. SISTEMA DE TEMAS

Implemente um sistema funcional de Dark Mode e Light Mode.

Requisitos:
- Alternância real entre os temas.
- Persistência da preferência do usuário, respeitando os mecanismos existentes.
- Tema inicial coerente com a experiência atual e, quando aplicável, com a preferência do sistema operacional.
- Evitar flashes de tema incorreto durante o carregamento.
- Todos os componentes deverão respeitar os tokens de tema.
- Nenhuma página deverá ficar parcialmente sem adaptação.

Se já existir um sistema de temas, avalie sua estrutura e evolua-o em vez de criar outro sistema paralelo.

## 4. DESIGN TOKENS

Estabeleça tokens reutilizáveis para:

- Cores.
- Backgrounds.
- Superfícies.
- Bordas.
- Textos.
- Estados de interação.
- Tipografia.
- Escalas de espaçamento.
- Raios de borda.
- Sombras.
- Transições.
- Breakpoints.

Utilize o mecanismo mais adequado à versão e configuração real do Tailwind CSS encontrada no projeto.

Não misture sistemas de tokens sem necessidade.

## 5. TIPOGRAFIA

Estabeleça uma hierarquia tipográfica clara:

- Títulos principais.
- Títulos de seção.
- Subtítulos.
- Texto de conteúdo.
- Metadados.
- Labels.
- Elementos auxiliares.

Priorize legibilidade, especialmente em notícias, reviews e detonados.

Se considerar necessário utilizar uma fonte externa, avalie disponibilidade, licenciamento, carregamento e desempenho antes de propor sua adoção.

## 6. COMPONENTES BASE

Modernize ou estabeleça componentes reutilizáveis para:

- Botões.
- Inputs.
- Textareas.
- Selects.
- Cards.
- Badges.
- Avatares.
- Modais.
- Dropdowns.
- Tooltips.
- Tabs.
- Breadcrumbs.
- Paginação.
- Skeletons.
- Alertas.
- Toasts.
- Estados vazios.
- Indicadores de carregamento.

Adapte essa lista aos componentes realmente necessários e existentes.

Cada componente deverá:
- Respeitar os dois temas.
- Possuir estados visuais coerentes.
- Ter comportamento responsivo quando aplicável.
- Manter consistência de espaçamento.
- Ser acessível por teclado quando interativo.
- Preservar compatibilidade com suas utilizações existentes.

Evite abstrações excessivas e componentes genéricos difíceis de manter.

## 7. NAVEGAÇÃO E ESTRUTURA GLOBAL

Prepare os padrões visuais que serão utilizados posteriormente em:

- Navbar pública.
- Sidebar autenticada.
- Header interno.
- Menus.
- Área de conteúdo.
- Footer.

Não redesenhe todas as páginas nesta fase. Estabeleça a fundação visual necessária para as próximas etapas.

## 8. DIRETRIZES DE QUALIDADE

A interface não deve parecer um template administrativo genérico.

Busque uma estética de produto gamer comercial, com:
- Hierarquia editorial.
- Profundidade visual.
- Imagens bem integradas.
- Contrastes equilibrados.
- Espaçamentos consistentes.
- Elementos visuais discretos.
- Microinterações refinadas.

Evite:
- Gradientes excessivos.
- Neon em todos os elementos.
- Sombras exageradas.
- Bordas em excesso.
- Cards repetitivos sem hierarquia.
- Animações desnecessárias.
- Texto com contraste insuficiente.

## 9. ADAPTAÇÃO À ARQUITETURA EXISTENTE

Antes de implementar qualquer componente:
1. Identifique a estrutura existente.
2. Localize os arquivos responsáveis pelos estilos globais.
3. Verifique os componentes que já podem ser reaproveitados.
4. Identifique possíveis conflitos.
5. Escolha a implementação mais compatível com o projeto.

Se uma solução proposta neste prompt não for adequada à arquitetura encontrada, utilize uma alternativa tecnicamente equivalente.

Não migre tecnologias, não reorganize toda a aplicação e não instale dependências sem justificativa e autorização.

Você poderá consultar documentação oficial na web caso encontre dúvidas sobre compatibilidade, recursos ou implementação.

Registre as fontes consultadas.

## 10. PRESERVAÇÃO DAS FUNCIONALIDADES

Não altere:
- Contratos de API.
- Backend.
- Autenticação.
- Autorização.
- Regras de negócio.
- Rotas.
- Fluxos funcionais.

Ao modernizar componentes existentes, preserve suas propriedades, callbacks e comportamentos.

## 11. VALIDAÇÃO

Após implementar:
- Execute o build.
- Execute os testes existentes.
- Verifique possíveis erros de TypeScript e console.
- Valide os temas claro e escuro.
- Verifique os componentes em diferentes larguras de tela.
- Verifique acessibilidade básica.
- Corrija problemas encontrados dentro do escopo desta fase.

Se houver limitações para validar visualmente no navegador, informe-as explicitamente.

## 12. RELATÓRIO FINAL

Crie:

UX_AUDIT/UXUI_02_DESIGN_SYSTEM.md

Documente:
- Decisões de identidade visual.
- Paleta implementada.
- Tokens criados.
- Estratégia dos temas.
- Componentes criados ou modernizados.
- Arquivos modificados.
- Adaptações realizadas em relação ao plano original.
- Testes executados e respectivos resultados.
- Pendências e recomendações para a próxima fase.

Apresente também um resumo executivo no final.

Não avance para a implementação da Landing Page. Aguarde aprovação.
```
