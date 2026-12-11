# UX_AUDIT — Pasta de Diagnóstico (UX/UI)

Pasta reservada para os **arquivos `.md` de diagnóstico** da auditoria UX/UI do
frontend, usados como feedback da ferramenta externa de redesign.

## Estrutura

```
UX_AUDIT/
├── README.md                     # este arquivo
├── prompts/
│   └── uxui-audit-prompt.md      # prompt a ser entregue à ferramenta externa
└── (saída esperada)
    └── GAMES_HUB_UXUI_AUDIT.md   # documento de auditoria (produzido pela ferramenta)
```

## Fluxo

1. **`prompts/uxui-audit-prompt.md`** contém o prompt completo da etapa
   "GAMES HUB — UX/UI 01" (auditoria completa, somente leitura).
2. A ferramenta externa executa o prompt na raiz do repositório e deve salvar
   o diagnóstico em **`UX_AUDIT/GAMES_HUB_UXUI_AUDIT.md`**.
3. O diagnóstico é revisado/aprovado antes de qualquer fase de implementação
   do redesign.

## Regras

- **Nenhum arquivo da aplicação é modificado durante a auditoria.**
- O backend, contratos de API, autenticação e regras de negócio não são tocados.
- A implementação do redesign só começa **depois** de aprovação do diagnóstico.
