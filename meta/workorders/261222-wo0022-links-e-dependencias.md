# WO 0022 — 0.1.20: links do Markdown em outra aba e dependencias com aviso de seguranca

> **Por que WO:** passos que o chat nao roda no repositorio — `npm install` (lock novo) e `npm run build`, com o `node_modules` do Windows.
> **Forma:** conferencia · **Tipo:** codigo
> **Ancoras lidas em:** HEAD `d58850b` («feat(markdown): 0.1.19 - ...»), arvore limpa e em dia com `origin/main` em 2026-12-22; `git status --short` de partida desta WO: os 7 ` M` do inventario (mais esta WO como `??`).
> **Verificado pelo chat:** jsdom 263/263 com o `papaparse` 5.7.2 (os dois testes de link falham contra o codigo de antes). `npm ci` + `vite build` verdes num clone Linux com este lock. Chrome real: link em aba nova com os arquivos abertos na original; Editar com digitacao e colagem dando a mesma saida nas versoes antigas e novas.
> **Aprovacao do dono:** «atualize as dependencias com aviso de seguranca e faca os links abrirem em outra aba» — 2026-12-22, no chat.
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `package-lock.json` | `npm audit fix` (33 pacotes, nenhum de versao maior) | 145 / 145 | crlf | `7e0333665f0a63d1d7978acd1fbf22d84aa65d25` |
| `src/viewers/renderMarkdown.js` | links em outra aba | 12 / 0 | lf | `54a29d61c91de40d151a3285ad493802c58fac9e` |
| `meta/CHANGELOG.md` | entrada 0.1.20 | 9 / 0 | lf | `781533e3878cb8ceab33369545c5db0ee2d48d1f` |
| `meta/CONTEXT.md` | arquivo critico; contagem de testes | 2 / 2 | lf | `245dd9fac4c42a28b96998908e9f7a07755d8b12` |
| `meta/IDEAS.md` | ideia do link concluida | 1 / 3 | lf | `970024765dd0d271ebd4864cfb7c653e743e47fd` |
| `meta/STATUS.md` | 0.1.19 e 0.1.20; Quebrado; backlog; ultima conversa | 9 / 4 | lf | `59190edbe4daab74a487ccef5a212a130393b5e1` |
| `logs/2026-12-22.md` | fechamento da wo0021; 0.1.20 | 10 / 0 | lf | `3c3a66cc6e125302aaecee48f31bbdc62c928dff` |

`+ / −` por `git diff --numstat` num clone do HEAD; na arvore do Windows, `git -c core.autocrlf=true diff --numstat`. O `sha1sum` e o do arquivo como esta no disco. O `package.json` NAO muda.

## Passos

1. `git pull --ff-only`; HEAD = `d58850b`. Diferente: PARE.
2. `git status --short` = exatamente os 7 ` M` e `?? meta/workorders/261222-wo0022-links-e-dependencias.md`. Faltou ou sobrou: PARE.
3. `sha1sum`, `numstat` e fim de linha (`git ls-files --eol`) dos 7 = o inventario. Diferente: PARE. **Antes do passo 4:** o `npm install` pode regravar o lock.
4. Nenhum `npm run dev` aberto. `npm install`; depois:
   - `git -c core.autocrlf=true diff --numstat -- package.json package-lock.json` igual ao inventario (`package.json` fora da saida). Mudou conteudo: PARE.
   - `npm ls papaparse prosemirror-view @tiptap/core markdown-it linkify-it` mostra 5.7.2 · 1.45.0 · 2.27.3 · 14.3.4 · 5.0.4, uma versao de cada. Diferente: PARE.
   - `npm audit --omit=dev` = 0. O audit completo ainda acusa `vite` e `esbuild` (servidor de desenvolvimento): esperado, esta no backlog. Nao rode `npm audit fix`. Aviso novo publicado depois desta WO nao para a aplicacao: relate.
5. Leia o diff (do lock, so a lista de versoes). Rode `npm run build`: tem de terminar sem erro (o aviso de pedaco maior que 500 kB ja existia). Vermelho: PARE, menu do CLAUDE.md, sem commit.
6. `git add` so dos 7 caminhos e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0022.txt`. O `dist/` nao entra.
7. Nao reescreva nada e nao escreva em doc: achado vai no relatorio.

## Commit

```
git add package-lock.json src/viewers/renderMarkdown.js meta/CHANGELOG.md meta/CONTEXT.md meta/IDEAS.md meta/STATUS.md logs/2026-12-22.md meta/workorders/261222-wo0022-links-e-dependencias.md
```

```
git commit -m "feat(markdown): 0.1.20 - links em outra aba e dependencias com aviso de seguranca" -m "npm audit fix sem versao maior: papaparse, prosemirror-view, tiptap core, markdown-it, linkify-it e ferramentas de build."
```

```
git push
```
