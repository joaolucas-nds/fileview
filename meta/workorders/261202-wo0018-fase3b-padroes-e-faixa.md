# WO 0018 — Fase 3b da grade: padroes palavra a palavra e faixa numerica

> **Por que WO:** um passo que o chat nao roda — o `npm run build` do repositorio (o `node_modules` e do Windows). Sem ele, seria bloco de git.
> **Forma:** conferencia · **Tipo:** codigo
> **Ancoras lidas em:** HEAD `484b258` («docs: registra 0.1.16 conferida pelo dono»), com `GIT_OPTIONAL_LOCKS=0 git log -3 --oneline` em 2026-12-02; `git status --short` de partida: os 7 ` M` e o `?? logs/2026-12-02.md` do inventario (mais esta WO como `??`).
> **Verificado pelo chat:** copia do HEAD (`git archive HEAD src`) com os dois arquivos de `src/` por cima, em jsdom 24 + React 18.3.1 + `@tanstack/react-table` 8.21.3 (bateria em `../testes-jsdom-chat/`): motor `test-motor.mjs` 20/20 e tela `test-3b.jsx` 26/26 — abas Valores+Padroes (texto) e Valores+Faixa (numerica, inclusive com `10,5` e vazio), `alegr*`/`alegre`/`*AUL*`, tres estados com o neutro guardado sem chip, valor OU padrao, ≥/≤ com texto invalido de borda vermelha que nao filtra, ordem com `10,5`, estado guardado ao trocar de aba, `preco` do JSON. Os dois falham contra o codigo de antes (prova de vida). Regressao: CSV 65/65, JSON 23/23, 3 mil linhas 6/6, formato do CSV 10/10, clique do meio 12/12. Os dois arquivos de `src/` gravados no repositorio sao byte a byte os testados.
> **Aprovacao do dono:** «Escreva a 3b (padrões e faixas)» — 2026-12-02, no chat. Spec decidida na DEC-015.
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `meta/CHANGELOG.md` | entrada 0.1.17 | 11 / 0 | lf | `b3a1c84344619f431ab7724972df2f94e28a2046` |
| `meta/CONTEXT.md` | arvore, ordenacao, padroes e faixa, `parseNum` | 4 / 2 | lf | `a8dbdfc5deee30e1063b4a6518eca4381ee58968` |
| `meta/ROADMAP.md` | fase 3: 3b entregue | 1 / 1 | lf | `63af31b675a035b8e74aae80f7a019ca326814cd` |
| `meta/STATUS.md` | 0.1.17; fase 3; ultima conversa | 4 / 1 | lf | `6bd36dc88f9d6c89c8dfdcca812a24b247be176c` |
| `meta/specs/261130-grade-de-dados-fase3.md` | Status IMPLEMENTADA | 1 / 1 | lf | `4e69f6ebac2f8b0a1f5bdb4f172711e02dc25a74` |
| `src/components/DataGrid.jsx` | abas «Padroes» e «Faixa» no painel; chips; condicao inativa guardada | 119 / 12 | lf | `234094d2e54706eb0c5e7ee7e7b347e0ab277567` |
| `src/components/grid/filter.js` | motor: padroes, faixa, `parseNum`, `isEmpty`; ordenacao com numero pt-BR | 174 / 32 | lf | `7e4da2a6cd2cc9d6576037ba8e9b15e084062709` |
| `logs/2026-12-02.md` | log do dia (NOVO) | novo, 25 linhas (`wc -l`) | lf | `16872cfc4cefe9173bd858cc9d61a951b3b55652` |

`+ / −` medido na VM do chat com `git -c core.autocrlf=true diff --numstat`; fim de linha por `git ls-files --eol` (arvore); o log e arquivo novo (LF).

## Passos

1. `git pull --ff-only`; HEAD = `484b258`. Diferente: PARE.
2. `git status --short` = exatamente os 7 ` M`, o `?? logs/2026-12-02.md` e `?? meta/workorders/261202-wo0018-fase3b-padroes-e-faixa.md`. Faltou ou sobrou: PARE.
3. `sha1sum` dos 8 e `git diff --numstat` dos 7 = o inventario; `wc -l` do log; o fim de linha por `git ls-files --eol` (o log, por Python: ainda nao esta no indice). Diferente: PARE.
4. Leia o diff inteiro e o log novo. Rode `npm run build`: tem de terminar sem erro (o aviso de pedaco maior que 500 kB ja existia). Vermelho: PARE, menu do CLAUDE.md, sem commit.
5. `git add` so dos 8 caminhos e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0018.txt`. O `dist/` nao entra.
6. Nao reescreva nada e nao escreva em doc: achado vai no relatorio.

## Commit

```
git add meta/CHANGELOG.md meta/CONTEXT.md meta/ROADMAP.md meta/STATUS.md meta/specs/261130-grade-de-dados-fase3.md src/components/DataGrid.jsx src/components/grid/filter.js logs/2026-12-02.md meta/workorders/261202-wo0018-fase3b-padroes-e-faixa.md
```

```
git commit -m "feat(grade): fase 3b - padroes palavra a palavra e faixa numerica" -m "Abas Padroes (texto) e Faixa (numero) no filtro da coluna, tres estados com neutro guardado, chips; numero pt-BR vale na faixa e na ordenacao. Versao 0.1.17."
```

```
git push
```
