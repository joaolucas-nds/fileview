# WO 0024 — 0.1.22: toda lista de objetos do JSON vira tabela (fase 5, parte 5a)

> **Por que WO:** passo que o chat nao roda no repositorio — `npm run build` com o `node_modules` do Windows, antes de um push que publica em producao.
> **Forma:** conferencia · **Tipo:** codigo
> **Ancoras lidas em:** HEAD `41decde` («Escreve a spec da fase 5 da grade e fecha a wo0023»), em dia com `origin/main` em 2026-12-25; `git status --short` de partida desta WO: os 9 ` M` do inventario e esta WO como `??`.
> **Verificado pelo chat:** jsdom 289/289 (26 novas; 4 delas falham contra o codigo de antes). `vite build` verde num clone Linux. Chrome real: lista longa e curta na raiz, lista dentro de objeto, 5 mil registros sem piora de tempo.
> **Aprovacao do dono:** «Fase 5: D1 a, D2 a, D3 a, D4 a, D5 a. Registre a decisão e escreva a 5a.» (2026-12-25, no chat).
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `src/viewers/JsonViewer.jsx` | lista na raiz e dentro de objeto vira tabela; `key` em Tabs e Painel | 52 / 14 | crlf | `15b9b059e2654f7a6a1830ac2d0aea7e42fcba64` |
| `meta/CHANGELOG.md` | entrada 0.1.22 | 10 / 0 | lf | `3d6cafcad0e36cf6451edb4d64d35e70d213203d` |
| `meta/CONTEXT.md` | como o Formulario trata as listas; `handleUpdate` corrigido | 5 / 4 | lf | `81057f8947aae741ee4d7c1a6daaf5b5d7600520` |
| `meta/DECISIONS.md` | DEC-020 e FIX-008 | 34 / 0 | lf | `33d9f1b56f4f428259b355bcff75decc948d9af5` |
| `meta/CEREBRO.md` | entrega ao dono: chat primeiro (circular do KCM) | 5 / 1 | lf | `477b1e3e7211ef10345c3a71c68d21971969c0ad` |
| `meta/ROADMAP.md` | fases 4 e 5 | 2 / 2 | lf | `83c085d69dccf53cffcd1d7a07599756c8d0ce74` |
| `meta/STATUS.md` | 0.1.22; Quebrado; backlog | 7 / 4 | lf | `3e6558be4f8929d67a324e10c42946cfcb945eb4` |
| `meta/specs/261225-grade-de-dados-fase5.md` | decidida | 1 / 1 | lf | `2c86a5fce9933f0931cb5c9d8d0fa28f68ae1f96` |
| `logs/2026-12-25.md` | continuacao do dia | 18 / 0 | lf | `385b7e161fc8e8cbd97da43e577af440d154cd84` |

`+ / −` por `git diff --numstat` num clone do HEAD; na arvore do Windows, `git -c core.autocrlf=true diff --numstat`. O `sha1sum` e o do arquivo como esta no disco. Nenhuma dependencia muda: nao ha `npm install`.

## Passos

1. `git pull --ff-only`; HEAD = `41decde`. Diferente: PARE.
2. `git status --short` = exatamente os 9 ` M` do inventario e `?? meta/workorders/261225-wo0024-listas-do-json-viram-tabela.md`. Faltou ou sobrou: PARE.
3. `sha1sum`, `numstat` e fim de linha (`git ls-files --eol`) dos 9 = o inventario. Diferente: PARE.
4. Leia o diff do `JsonViewer.jsx`. Confira: o retorno da lista na raiz vem DEPOIS de todos os hooks do `FormView`; os caminhos sao listas (`[]`, `[key, k]`), nunca texto pontuado (FIX-004); `TabLayout` e `PanelLayout` levam `key={active.key}`. Falhou: PARE.
5. `npm run build`: tem de terminar sem erro (o aviso de pedaco maior que 500 kB ja existia). Vermelho: PARE, menu do CLAUDE.md, sem commit.
6. `git add` so dos 9 caminhos e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0024.txt`. O `dist/` nao entra.
7. Nao reescreva nada e nao escreva em doc: achado vai no relatorio.

## Commit

```
git add src/viewers/JsonViewer.jsx meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/CEREBRO.md meta/ROADMAP.md meta/STATUS.md meta/specs/261225-grade-de-dados-fase5.md logs/2026-12-25.md meta/workorders/261225-wo0024-listas-do-json-viram-tabela.md
```

```
git commit -m "feat(json): 0.1.22 - toda lista de objetos vira tabela no Formulario" -m "Lista na raiz abre como tabela na tela toda; lista dentro de objeto, abaixo dos campos dele (DEC-020, parte 5a). Em Tabs e Painel o filtro nao passa mais de uma secao para outra (FIX-008)."
```

```
git push
```
