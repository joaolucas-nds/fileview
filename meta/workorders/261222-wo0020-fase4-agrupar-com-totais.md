# WO 0020 — Fase 4 da grade: agrupar em ate 3 niveis, com totais

> **Por que WO:** um passo que o chat nao roda no repositorio — o `npm run build` com o `node_modules` do Windows. Sem ele, seria bloco de git.
> **Forma:** conferencia · **Tipo:** codigo
> **Ancoras lidas em:** HEAD `6c53c33` («docs: transferencia de conversa, ideias em aberto e texto vencido corrigido»), com `GIT_OPTIONAL_LOCKS=0 git log -3` em 2026-12-22, arvore limpa e em dia com `origin/main`; `git status --short` de partida desta WO: os 10 ` M` e os 3 `??` do inventario (mais esta WO como `??`).
> **Verificado pelo chat:** copia do HEAD com os seis arquivos de `src/` por cima. jsdom 24 + React 18.3.1 + `@tanstack/react-table` 8.21.3: motor `test-grupo-motor.mjs` 23/23 e tela `test-grupo.jsx` 52/52 (os dois falham contra o codigo de antes — prova de vida); regressao motor 20/20, CSV 65/65, JSON 23/23, 3b 26/26, 3 mil linhas 6/6, formato 10/10, clique do meio 12/12. Em `test-csv.jsx`, duas verificacoes mudaram de proposito: a barra da grade agora e fixa (DEC-017, D1). `npm ci` + `vite build` verdes num clone Linux, e a tela conferida num Chrome real com `teste.csv`, `teste.json` e `teste-excel-ponto-e-virgula.csv`. **Nao verificado:** 50 mil linhas agrupadas na tela (falta memoria no ambiente do chat, tambem com o codigo de antes); esta no roteiro do dono.
> **Aprovacao do dono:** «escreva a fase 4» — 2026-12-22, no chat. Spec decidida na DEC-017.
> **Segunda entrega:** a primeira tentativa (relatorio `261222-1117`) parou porque esta WO nao estava no disco. O codigo de `src/` e o mesmo do zip; mudaram STATUS, IDEAS e log.
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `meta/CHANGELOG.md` | entrada 0.1.18 | 16 / 0 | lf | `8e9381ff53139f8050a078064ce4c16da3f4a9d1` |
| `meta/CONTEXT.md` | arvore, agrupar, totais, teto; bateria de testes | 13 / 4 | lf | `b5304b7a5c2796a318d70af49b2102bf8a283313` |
| `meta/IDEAS.md` | tres ideias novas | 14 / 0 | lf | `3cf09e048086a3e9e9d89e82c1b132bf5764078a` |
| `meta/ROADMAP.md` | fase 4: escrita, falta a tela | 1 / 1 | lf | `7eb908cfc41e190db03953a29d5df600b4340dc2` |
| `meta/STATUS.md` | 0.1.18; dois bugs em Quebrado; backlog 0.1.19 e fase 5; ultima conversa | 10 / 4 | lf | `e3e1e16316c2acf3ca2eeaf5ac5244983aef5674` |
| `meta/specs/261202-grade-de-dados-fase4.md` | Status IMPLEMENTADA | 1 / 1 | lf | `e2fc1c75462160337956f2dbe3ed6c845114cb82` |
| `src/components/DataGrid.jsx` | grupos, totais, Total geral, D3, barra fixa | 301 / 99 | lf | `72b66ef941dbb54e3ab759930ba8be86acf51e5f` |
| `src/viewers/CsvViewer.jsx` | texto de ajuda | 1 / 1 | lf | `3d26c8f91552508862472e380ee4c3c2b8839e67` |
| `src/viewers/JsonViewer.jsx` | texto de ajuda | 1 / 1 | crlf | `eef56407b2d988850693854992a166a5f0bdd1c6` |
| `logs/2026-12-22.md` | conversa 2 | 30 / 0 | lf | `915f5a2f42d9ccaef1cd8c403b28276423a8bcfa` |
| `src/components/grid/group.js` | motor de agrupar (NOVO) | novo, 181 linhas (`wc -l`) | lf | `e2c222070c22dea0a918223d59a8b5cc659f7585` |
| `src/components/grid/GroupBar.jsx` | linha «Agrupar:» (NOVO) | novo, 125 linhas (`wc -l`) | lf | `a00f65dd0af73f3fc89443c79aa43a746433a8bc` |
| `src/components/grid/ui.js` | pecas comuns dos paineis (NOVO) | novo, 50 linhas (`wc -l`) | lf | `0723bb7666099ef13215396b10544004c43c7006` |

`+ / −` por `git diff --numstat` num clone do HEAD (indice em LF); na arvore do Windows, use `git -c core.autocrlf=true diff --numstat` se a configuracao nao estiver ligada. O `JsonViewer.jsx` fica em CRLF, como ja estava, e o `sha1sum` e o do arquivo em CRLF. Os tres arquivos novos sao LF.

## Passos

1. `git pull --ff-only`; HEAD = `6c53c33`. Diferente: PARE.
2. `git status --short` = exatamente os 10 ` M`, os 3 `??` de `src/components/grid/` e `?? meta/workorders/261222-wo0020-fase4-agrupar-com-totais.md`. Faltou ou sobrou: PARE.
3. `sha1sum` dos 13 e `git diff --numstat` dos 10 = o inventario; fim de linha dos 10 por `git ls-files --eol` (os novos, por Python: ainda nao estao no indice). Diferente: PARE.
4. Leia o diff inteiro e os tres arquivos novos. Rode `npm run build`: tem de terminar sem erro (o aviso de pedaco maior que 500 kB ja existia). Vermelho: PARE, menu do CLAUDE.md, sem commit.
5. `git add` so dos 13 caminhos e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0020.txt`. O `dist/` nao entra.
6. Nao reescreva nada e nao escreva em doc: achado vai no relatorio.

## Commit

```
git add meta/CHANGELOG.md meta/CONTEXT.md meta/IDEAS.md meta/ROADMAP.md meta/STATUS.md meta/specs/261202-grade-de-dados-fase4.md src/components/DataGrid.jsx src/viewers/CsvViewer.jsx src/viewers/JsonViewer.jsx logs/2026-12-22.md src/components/grid/group.js src/components/grid/GroupBar.jsx src/components/grid/ui.js meta/workorders/261222-wo0020-fase4-agrupar-com-totais.md
```

```
git commit -m "feat(grade): fase 4 - agrupar em ate 3 niveis com totais" -m "Linha Agrupar fixa, grupos que recolhem, soma/media/min/max por coluna, Total geral e So totais; editar a coluna agrupada leva a linha ao grupo novo. Versao 0.1.18."
```

```
git push
```
