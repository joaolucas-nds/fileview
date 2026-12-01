# WO 0017 — CSV mantem o separador (`;`) e texto com BOM salva com BOM (FIX-006)

> **Por que WO:** um passo que o chat nao roda — o `npm run build` do repositorio (o `node_modules` e do Windows). Sem ele, seria bloco de git.
> **Forma:** conferencia · **Tipo:** codigo
> **Ancoras lidas em:** HEAD `5e3463c` («docs: fecha o merge do KCM v1.172.0»), com `GIT_OPTIONAL_LOCKS=0 git log -3 --oneline` em 2026-12-01; `git status --short` de partida: os 7 ` M` do inventario abaixo (mais esta WO como `??`).
> **Verificado pelo chat:** copia do HEAD (`git archive HEAD src`) com os dois arquivos de `src/` por cima, em jsdom 24 + React 18.3.1 + `@tanstack/react-table` 8.21.3 + papaparse 5.4.1 (bateria em `../testes-jsdom-chat/`): `test-csvfmt` 10/10 — CSV com `;` e BOM abre em 3 colunas, editar regrava com `;` e sem aspas em «10,5», Salvar devolve o BOM; CSV com `,` e LF continua igual e salva sem BOM; tab preservado; JSON com BOM abre (o BOM fica fora do conteudo) e salva com BOM. Contra o codigo de antes: 5 falhas (prova de vida). Regressao: CSV 65/65, JSON 23/23, 3 mil linhas 6/6, clique do meio 12/12. Os dois arquivos gravados no repositorio sao byte a byte os testados.
> **Aprovacao do dono:** «Escreva o conserto do CSV com ponto e vírgula e do BOM.» — 2026-12-01, no chat.
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `logs/2026-12-01.md` | Conversa 5 | 16 / 0 | lf | `db8e69bd413ae4c30d4e33dc18728d350f5a83a5` |
| `meta/CHANGELOG.md` | entrada 0.1.16 | 7 / 0 | lf | `db4c4ce904c8b15dfb57b45434373d7177062c2e` |
| `meta/CONTEXT.md` | `content`/`bom` no AppContext, separador no CsvViewer, sub-armadilha de leitura | 5 / 2 | lf | `fdfb71d71a94db5e46adcb02f9b100e0b14a39f5` |
| `meta/DECISIONS.md` | FIX-006 | 11 / 0 | lf | `05a306bed2ddd8d55c40e8ca2a9392fc556362c2` |
| `meta/STATUS.md` | 0.1.16; Quebrado vazio; ultima conversa | 4 / 1 | lf | `84f20379c14696a9e764a66e85e318a415948975` |
| `src/context/AppContext.jsx` | abre texto pelos bytes, campo `bom`, Salvar devolve o BOM | 11 / 3 | lf | `f93413b59bfb8f713de938250463beb4cb9e62bd` |
| `src/viewers/CsvViewer.jsx` | `meta.delimiter` do Papa no `serialize` | 9 / 6 | lf | `2c1e5d3c5b989438be1a104ef77cf9683cbb429a` |

`+ / −` medido na VM do chat com `git -c core.autocrlf=true diff --numstat`; fim de linha por `git ls-files --eol` (arvore).

## Passos

1. `git pull --ff-only`; HEAD = `5e3463c`. Diferente: PARE.
2. `git status --short` = exatamente os 7 ` M` do inventario mais `?? meta/workorders/261201-wo0017-csv-separador-e-bom.md`. Faltou ou sobrou: PARE.
3. `sha1sum` dos 7 e `git diff --numstat` = o inventario; o fim de linha por `git ls-files --eol`. Diferente: PARE.
4. Leia o diff inteiro. Rode `npm run build`: tem de terminar sem erro (o aviso de pedaco maior que 500 kB ja existia). Vermelho: PARE, menu do CLAUDE.md, sem commit.
5. `git add` so dos 7 caminhos e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0017.txt`. O `dist/` do build nao entra (esta no `.gitignore`).
6. Nao reescreva nada e nao escreva em doc: achado vai no relatorio.

## Commit

```
git add src/context/AppContext.jsx src/viewers/CsvViewer.jsx meta/STATUS.md meta/CHANGELOG.md meta/DECISIONS.md meta/CONTEXT.md logs/2026-12-01.md meta/workorders/261201-wo0017-csv-separador-e-bom.md
```

```
git commit -m "fix(csv): mantem o separador do arquivo e o BOM UTF-8 (FIX-006)" -m "CSV com ponto e virgula era regravado com virgula; texto com BOM salvava sem ele, porque file.text() o descartava na abertura. Versao 0.1.16."
```

```
git push
```
