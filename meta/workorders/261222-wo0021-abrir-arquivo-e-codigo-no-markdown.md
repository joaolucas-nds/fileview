# WO 0021 — 0.1.19: abrir arquivo, bloco de codigo com «Copiar» e cores, HTML do Markdown limpo

> **Por que WO:** passos que o chat nao roda no repositorio — `npm install` (dependencia nova) e `npm run build`, com o `node_modules` do Windows.
> **Forma:** conferencia · **Tipo:** codigo
> **Ancoras lidas em:** HEAD `e774320` («feat(grade): fase 4 - agrupar em ate 3 niveis com totais»), arvore limpa e em dia com `origin/main` em 2026-12-22; `git status --short` de partida desta WO: os 14 ` M` e o `?? src/viewers/renderMarkdown.js` do inventario (mais esta WO como `??`).
> **Verificado pelo chat:** copia do HEAD com os arquivos por cima. jsdom: `test-abrir.jsx` 9/9 e `test-md.jsx` 15/15 (os dois falham contra o codigo de antes); regressao 237/237. `npm ci` + `vite build` verdes num clone Linux, com este `package-lock.json`. Chrome real: copiar pela area de transferencia, `<img onerror>` que nao roda mais, reabrir arquivo ja aberto e depois de fechar, cores na Previa e no Editar.
> **Aprovacao do dono:** «escreva a 0.1.19 com abrir arquivo, copiar bloco, cores no codigo e a correcao do HTML» — 2026-12-22, no chat.
> **Proximo comando:** nenhum — conferencia na tela e do dono, pelo roteiro entregue no chat.

## Inventario

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `package.json` | `dompurify` | 1 / 0 | crlf | `8adb7e94f0ee3a0e26e4d75d6419182a7325a111` |
| `package-lock.json` | `dompurify` e o tipo opcional dele | 17 / 0 | crlf | `be99e5391be74f8207aa74a33c271013c2338185` |
| `src/App.css` | barra do bloco e cores `.hljs-*` | 25 / 0 | crlf | `d0f515fbecb9111dc986f7ee7b353bc50806d692` |
| `src/App.jsx` | usa `openFiles` | 2 / 2 | crlf | `a6809b3af308d8b67d602aed9f7ce16d2fea218a` |
| `src/components/DropZone.jsx` | usa `openFiles`; nao abre duas vezes | 4 / 3 | crlf | `b1f7298938a61935f8277d4e5b1a46e5ff2b47fd` |
| `src/components/Sidebar.jsx` | usa `openFiles`; campo limpo depois do uso | 4 / 4 | crlf | `ffdc05ac868ff09a28625e9c1a565ea96ede90e6` |
| `src/context/AppContext.jsx` | `readFile` e `openFiles` | 56 / 41 | lf | `3caf4658c81d01e8124d48549e1f3e0b2fa43c4d` |
| `src/viewers/MarkdownViewer.jsx` | usa `renderMarkdown`; botao «Copiar» | 20 / 5 | crlf | `5a9f01a27076f0b2acc6234488606c95ae2555d6` |
| `src/viewers/renderMarkdown.js` | Markdown -> HTML limpo (NOVO) | novo, 45 linhas (`wc -l`) | lf | `6627f24219b7995e06e053fccc5bc62f0e08ccee` |
| `meta/CHANGELOG.md` | entrada 0.1.19 | 18 / 0 | lf | `825463e8ed92fc902d20e5b08a1c1f1e863f61c8` |
| `meta/CONTEXT.md` | stack, arvore, `openFiles`, arquivo critico | 7 / 4 | lf | `9c0f453bc7abbe972721cf81190749c89b3d7429` |
| `meta/DECISIONS.md` | DEC-018 e FIX-007 | 32 / 0 | lf | `cf1ccc6bcc3723af2c3665bf644314b4fff284f8` |
| `meta/IDEAS.md` | item feito; ideia do link externo | 4 / 1 | lf | `01d7b32f436fea8a413600f818e3baf4fedc97b5` |
| `meta/STATUS.md` | 0.1.18 e 0.1.19; Quebrado; backlog; ultima conversa | 9 / 6 | lf | `1ab2fdfabab441c5a918fffd1f563778c8948c20` |
| `logs/2026-12-22.md` | fechamento da wo0020; 0.1.19 | 10 / 0 | lf | `da347426285c640f68c9671d45ec6cb4396a5175` |

`+ / −` por `git diff --numstat` num clone do HEAD; na arvore do Windows, `git -c core.autocrlf=true diff --numstat`. O `sha1sum` e o do arquivo como esta no disco (CRLF onde a coluna diz).

## Passos

1. `git pull --ff-only`; HEAD = `e774320`. Diferente: PARE.
2. `git status --short` = exatamente os 14 ` M`, o `?? src/viewers/renderMarkdown.js` e `?? meta/workorders/261222-wo0021-abrir-arquivo-e-codigo-no-markdown.md`. Faltou ou sobrou: PARE.
3. `sha1sum` dos 15 e `numstat` dos 14 = o inventario; fim de linha por `git ls-files --eol` (o novo, por Python). Diferente: PARE. **Faca isto ANTES do passo 4:** o `npm install` pode regravar o lock.
4. `npm install`. Depois, `git -c core.autocrlf=true diff --numstat -- package.json package-lock.json` tem de continuar igual ao inventario; so o fim de linha pode ter mudado (diga no relatorio). Mudou conteudo: PARE. Nao rode `npm audit fix`: os avisos sao antigos e estao no backlog.
5. Leia o diff inteiro e o `renderMarkdown.js`. Rode `npm run build`: tem de terminar sem erro (o aviso de pedaco maior que 500 kB ja existia). Vermelho: PARE, menu do CLAUDE.md, sem commit.
6. `git add` so dos 15 caminhos e desta WO; `git diff --cached --stat` conferido caminho a caminho contra o inventario ANTES do commit; commit; push; relatorio em `../AAMMDD-HHMM-code-fileview-apply-wo0021.txt`. O `dist/` nao entra.
7. Nao reescreva nada e nao escreva em doc: achado vai no relatorio.

## Commit

```
git add package.json package-lock.json src/App.css src/App.jsx src/components/DropZone.jsx src/components/Sidebar.jsx src/context/AppContext.jsx src/viewers/MarkdownViewer.jsx src/viewers/renderMarkdown.js meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/IDEAS.md meta/STATUS.md logs/2026-12-22.md meta/workorders/261222-wo0021-abrir-arquivo-e-codigo-no-markdown.md
```

```
git commit -m "feat(markdown): 0.1.19 - copiar e colorir bloco de codigo, HTML limpo e abrir arquivo na frente" -m "Primeiro da lista fica na frente, inclusive reaberto (FIX-007); renderMarkdown com lowlight e DOMPurify (DEC-018)."
```

```
git push
```
