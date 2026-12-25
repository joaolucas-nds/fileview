# WO 0023 — 0.1.21: o modo Editar do Markdown para de apagar conteudo

> **Por que WO:** passos que o chat nao roda no repositorio — `npm install` (dependencias novas) e `npm run build`, com o `node_modules` do Windows.
> **Forma:** conferencia · **Tipo:** codigo
> **Ancoras lidas em:** HEAD `9011948` («feat(markdown): 0.1.20 - ...»), em dia com `origin/main` em 2026-12-25; `git status --short` de partida desta WO: os 11 ` M` e os 5 `??` do inventario (mais esta WO como `??`).
> **Verificado pelo chat:** jsdom 298/298 (o `test-editar.jsx` falha contra o codigo de antes); 700 blocos de 23 arquivos reais editados um a um, sem perda. `npm ci` + `vite build` verdes num clone Linux com este lock. Chrome real: digitar, marcar tarefa, colar HTML com script, link pelos tres caminhos.
> **Refeita em 2026-12-25:** a 1a entrega parou no passo 6 (relatorio `261223-1747`): HTML do `.md` rodava script. Reproduzido no app inteiro e corrigido: `countNodes` por `DOMParser`; `KNOWN_OPEN` so na forma exata; caixa de tarefa so a criada pelo leitor (`TASK_BOX`, tokens do arquivo marcados antes). No mesmo lote: botao de link e fim do alinhamento.
> **Aprovacao do dono:** «escreva a 0.1.21 com o Editar sem perder link, imagem e tarefa.» (2026-12-23) e «tire os botões de alinhar e ponha o botão de link no Editar» (2026-12-25), no chat.
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `package.json` | 8 extensoes do Tiptap 2.27; sai a de alinhamento | 8 / 1 | crlf | `803ee000e92ae49eb634831bf03a2367ed81db2d` |
| `package-lock.json` | idem | 76 / 19 | crlf | `bc7e356f990989bba4ef76367781c77aa505a490` |
| `src/App.css` | tarefa, imagem e HTML cru no Editar | 14 / 0 | crlf | `d709b73b744842eaaa11f0d888a1e2680304c166` |
| `src/editors/MarkdownEditor.jsx` | usa os modulos novos; botao de link; sem alinhar | 32 / 32 | crlf | `faefe087518571f94388986d5c8484560b8b0397` |
| `src/editors/markdownExtensions.js` | o que o Editar conhece (NOVO) | novo, 248 linhas (`wc -l`) | lf | `8a31ef2ee35f9c78115407e81b0fd971caa6889d` |
| `src/editors/preserveSource.js` | bloco intacto = trecho do arquivo (NOVO) | novo, 149 linhas (`wc -l`) | lf | `5cca3d772a937362b90e665fa76f944ad953b0bf` |
| `src/editors/LinkPopover.jsx` | painel do link (NOVO) | novo, 100 linhas (`wc -l`) | lf | `ed204af42bf924e1a77c3dd61cb26d0cfd270898` |
| `src/components/grid/ui.js` | comentario: o painel do link tambem usa | 2 / 1 | lf | `9a1228a2ddc38e4a2a836380e5d67ad3489d7141` |
| `meta/CHANGELOG.md` | entrada 0.1.21 | 19 / 0 | lf | `bb27ff05447b9b023778ae504a3b64404f37e0e9` |
| `meta/CONTEXT.md` | como o editor funciona; arvore | 11 / 6 | lf | `ce09274bf007f8b52720857e036df0d2c8c834f5` |
| `meta/DECISIONS.md` | DEC-019 | 24 / 0 | lf | `4fb2f3fb1247453999d55364f8426d67ee2d6d0f` |
| `meta/CEREBRO.md` | passo manual com comando pronto | 1 / 0 | lf | `a37da7c4e5a09fec8e869a97dbafa9742ffe39cb` |
| `meta/IDEAS.md` | ideia: inserir imagem | 3 / 0 | lf | `850a67534b0bae6c2ea9989e15479fb9ad84b093` |
| `meta/STATUS.md` | 0.1.20 e 0.1.21; Quebrado; backlog | 9 / 6 | lf | `1ec041924af6b80a153f79f93dab44113af336b6` |
| `logs/2026-12-23.md` | log de 23/12 (NOVO) | novo, 23 linhas (`wc -l`) | lf | `a0b6eefcdc7f7f1889ba617486d8a228e67174bc` |
| `logs/2026-12-25.md` | log de 25/12 (NOVO) | novo, 21 linhas (`wc -l`) | lf | `a160e52dd0fb02bf0d62e5f69b0f0cad22a69cc0` |

`+ / −` por `git diff --numstat` num clone do HEAD; na arvore do Windows, `git -c core.autocrlf=true diff --numstat`. O `sha1sum` e o do arquivo como esta no disco.

## Passos

1. `git pull --ff-only`; HEAD = `9011948`. Diferente: PARE.
2. `git status --short` = exatamente os 11 ` M`, os 5 `??` do inventario e `?? meta/workorders/261223-wo0023-editar-sem-perder-conteudo.md`. Faltou ou sobrou: PARE.
3. `sha1sum` dos 16, `numstat` dos 11 e fim de linha (`git ls-files --eol`; os novos, por Python) = o inventario. Diferente: PARE. **Antes do passo 4:** o `npm install` pode regravar o lock.
4. Nenhum `npm run dev` DESTE projeto aberto. `npm install`; depois:
   - `git -c core.autocrlf=true diff --numstat -- package.json package-lock.json` igual ao inventario. Mudou conteudo: PARE.
   - `npm ls @tiptap/core @tiptap/pm` mostra uma versao so de cada (2.27.3), e `npm ls @tiptap/extension-text-align` sai vazio. Duas versoes: PARE (o editor quebra).
   - `npm audit --omit=dev` = 0. Aviso novo publicado depois desta WO nao para a aplicacao: relate. Nao rode `npm audit fix`.
5. Leia o diff e os arquivos novos; repita a prova do `261223-1747` contra `countNodes` e `KNOWN_OPEN`: HTML do arquivo rodando = PARE. Rode `npm run build`: tem de terminar sem erro (o aviso de pedaco maior que 500 kB ja existia; o do `MarkdownEditor` cresce para cerca de 590 kB). Vermelho: PARE, menu do CLAUDE.md, sem commit.
6. `git add` so dos 16 caminhos e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0023.txt`. O `dist/` nao entra.
7. Nao reescreva nada e nao escreva em doc: achado vai no relatorio.

## Commit

```
git add package.json package-lock.json src/App.css src/editors/MarkdownEditor.jsx src/editors/markdownExtensions.js src/editors/preserveSource.js src/editors/LinkPopover.jsx src/components/grid/ui.js meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/CEREBRO.md meta/IDEAS.md meta/STATUS.md logs/2026-12-23.md logs/2026-12-25.md meta/workorders/261223-wo0023-editar-sem-perder-conteudo.md
```

```
git commit -m "fix(markdown): 0.1.21 - o modo Editar para de apagar conteudo do arquivo" -m "Bloco intacto sai igual ao arquivo; link, imagem, tarefa, tabela e HTML sobrevivem no bloco editado (DEC-019). Botao de link (Ctrl+K); saem os botoes de alinhar."
```

```
git push
```
