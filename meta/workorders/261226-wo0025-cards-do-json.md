# WO 0025 — 0.1.23: vista de cards para as listas do JSON (fase 5, parte 5b)

> **Por que WO:** passo que o chat nao roda no repositorio — `npm run build` com o `node_modules` do Windows, antes de um push que publica em producao.
> **Forma:** conferencia · **Tipo:** codigo
> **Config sugerida:** Sonnet, `/effort medium`.
> **Ancoras lidas em:** HEAD `cfde747` («docs: transferencia de conversa e roteiros em arquivo»), em dia com `origin/main` em 2026-12-26; `git status --short` de partida desta WO: os 9 ` M` e os 3 `??` do inventario, e esta WO como `??`.
> **Verificado pelo chat:** jsdom 345/345 (56 novas, em `test-cards`; no codigo de antes esse teste falha na primeira verificacao). `vite build` verde num clone Linux. Chrome real: os itens do roteiro do dono e 10 mil registros.
> **Aprovacao do dono:** «0.1.18: 14/14 ok, pode registrar e começar a 5b» (2026-12-26, no chat). As escolhas de tela sao as da DEC-020.
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `src/components/grid/card.js` | NOVO: regras dos cards, sem DOM | 83 / 0 | lf | `04e823089feb4bc4fa0cd948bea8d0373d3d5dea` |
| `src/components/grid/CardGrid.jsx` | NOVO: desenho dos cards e setas | 213 / 0 | lf | `a1c786e0b1bfa484948ccd313559c1a354e29865` |
| `src/components/grid/CardBar.jsx` | NOVO: barra dos cards | 177 / 0 | lf | `1fbcdd2a4fb62813caf682ad9222a8e6c27bdb8b` |
| `src/components/DataGrid.jsx` | troca de vista; `touched`; painel do filtro ancorado na barra | 62 / 13 | lf | `d4db653e3d8af06b9895c8c207a0c2372a68ffa2` |
| `src/viewers/JsonViewer.jsx` | liga os cards; «Blocos»; foco e Esc no registro completo | 33 / 8 | crlf | `9c9b9a4988381ec293b8d5b51bedf7deeea52a2f` |
| `meta/CHANGELOG.md` | entrada 0.1.23 | 18 / 0 | lf | `2f89970c6a222e3530dfed0aa0a2801bd560ca2b` |
| `meta/CONTEXT.md` | como os cards funcionam | 13 / 5 | lf | `701f14b300d65e08987dca6bf9b18072fc1b7437` |
| `meta/GLOSSARY.md` | Card; Blocos | 2 / 1 | lf | `c4ed4e27f85bf35e162e5dbd83b2e18a6f57a0cf` |
| `meta/ROADMAP.md` | fase 4 fechada; 5b escrita | 2 / 2 | lf | `e734db504750d53926aa6671510bf4f62425db86` |
| `meta/STATUS.md` | 0.1.18 conferida; 0.1.23 | 7 / 5 | lf | `528df7628ded760dd8d788ec0e3fea4f12425e82` |
| `meta/specs/261225-grade-de-dados-fase5.md` | estado e medicao da 5b | 3 / 2 | lf | `125a74cf2fc8039864c82fe90945dabbdaee1704` |
| `logs/2026-12-26.md` | conversa 2 | 22 / 0 | lf | `f00c9a6e83527bf883e711440f0d379761e9fae3` |

`+ / −` por `git diff --numstat` num clone do HEAD; na arvore do Windows, `git -c core.autocrlf=true diff --numstat`. Arquivo novo nao aparece no `numstat` antes do `git add`: confira os 3 pelo `sha1sum` e, depois do `add`, pelo `--cached`. O `sha1sum` e o do arquivo como esta no disco. Nenhuma dependencia muda: nao ha `npm install`.

## Passos

1. `git pull --ff-only`; HEAD = `cfde747`. Diferente: PARE.
2. `git status --short` = exatamente os 9 ` M` e os 3 `??` do inventario e `?? meta/workorders/261226-wo0025-cards-do-json.md`. Faltou ou sobrou: PARE.
3. `sha1sum`, `numstat` e fim de linha (`git ls-files --eol`; nos novos, `git ls-files --eol -o --exclude-standard`) dos 12 = o inventario. Diferente: PARE.
4. Leia o diff de `src/`. Confira, e PARE se falhar:
   - `CardGrid.jsx` nao chama `onCommit` nem altera valor; `onOpen` recebe `Number(row.id)`, o indice ORIGINAL (FIX-002);
   - o unico `<img>` recebe o que passou por `imageUrl` (so `https:`, `http:`, `data:image/`), com `referrerPolicy="no-referrer"`, e `image` comeca em `null` (DEC-020, D4); nao ha `innerHTML`;
   - no `DataGrid.jsx`, nenhum filtro, ordem ou total foi reescrito: os cards recebem `items`;
   - no `JsonViewer.jsx`, a chave do layout continua `cards`; so o rotulo virou «Blocos».
5. `npm run build`: tem de terminar sem erro (o aviso de pedaco maior que 500 kB ja existia). Vermelho: PARE, menu do CLAUDE.md, sem commit.
6. `git add` so dos 12 caminhos e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0025.txt`. O `dist/` nao entra.
7. Nao reescreva nada e nao escreva em doc: achado vai no relatorio.

## Commit

```
git add src/components/grid/card.js src/components/grid/CardGrid.jsx src/components/grid/CardBar.jsx src/components/DataGrid.jsx src/viewers/JsonViewer.jsx meta/CHANGELOG.md meta/CONTEXT.md meta/GLOSSARY.md meta/ROADMAP.md meta/STATUS.md meta/specs/261225-grade-de-dados-fase5.md logs/2026-12-26.md meta/workorders/261226-wo0025-cards-do-json.md
```

```
git commit -m "feat(json): 0.1.23 - vista de cards para as listas do JSON" -m "Botao Tabela/Cards na barra da grade, com os mesmos filtros, grupos e totais; imagem so a pedido; o layout de secoes Cards passa a Blocos (DEC-020, parte 5b). Registro editado na janela fica a vista (DEC-015). Registra a 0.1.18 conferida pelo dono."
```

```
git push
```
