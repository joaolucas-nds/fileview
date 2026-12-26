# GLOSSARY.md — Termos do Projeto FileView

> Termos próprios que o assistente reexplicaria a cada conversa sem este arquivo.
> Só o que não é óbvio para alguém de fora.

> **Mudanças nesta revisão (2026-11-10, DEC-011):** a seção «Kit de Contexto e ASU» virou «Kit de Contexto e modo Code». Os quatro termos do ASU (ASU, Instrução ASU, `replace_file`, `replace_context_block`) e «Doc rolante» (regra que só existia por causa do ASU) foram condensados numa entrada histórica — o detalhe está em HISTORY.md §5. Saíram os três comandos `python -m src ...` do ASU. Entraram WO, `/apply-wo`, `/wrap`, `/sondar`, raia, relatório de trabalho e `INSTRUCOES-DO-PROJETO.md`.

---

## Conceitos do projeto
- **Viewer** — componente React que exibe um arquivo em modo somente leitura (ex: `MarkdownViewer`, `PdfViewer`). Não chama `updateContent`.
- **Editor** — componente que permite modificar o conteúdo (ex: `MarkdownEditor`, `SourceEditor`). Chama `updateContent` no onChange/onUpdate.
- **Mode** — modo de exibição atual de um arquivo. Valores: `preview` (MD renderizado, read-only), `edit` (WYSIWYG Tiptap), `source` (textarea raw dark), `view` (padrão para JSON/CSV — árvore ou tabela), `form` (JSON — modo Formulário).
- **ActiveFile** — objeto derivado em AppContext: `files.find(f => f.id === activeId)`. É o arquivo atualmente em foco.
- **isDirty** — `true` quando `content !== originalContent`. Exibe o dot laranja na tab e na sidebar; habilita o botão "Salvar ↓".
- **Blob URL** — URL do tipo `blob:http://localhost:5173/...` criada com `URL.createObjectURL(blob)`. É como o PDF fica no estado React (`content`) e o que o `<iframe>` do `PdfViewer` abre (DEC-012); nasceu para evitar o ArrayBuffer detachado pelo worker do PDF.js (FIX-001). Deve ser revogada com `URL.revokeObjectURL` ao fechar o arquivo.
- **DataGrid** — `src/components/DataGrid.jsx`, a grade de dados compartilhada (DEC-013, fase 2b): TanStack Table v8 por baixo, seleção de célula por teclado, edição por cima da célula, largura de coluna fixa depois da abertura. A identidade da linha é o índice no dado original.
- **`__dataIdx`** *(até 0.1.11)* — campo que o CsvViewer antigo injetava em cada linha filtrada para lembrar o índice original (FIX-002). Desde a 0.1.12 o `DataGrid` usa o próprio índice como identidade da linha.
- **FormView** — o modo Formulário do JsonViewer; converte o JSON num layout visual (Blocos/Tabs/Painel; «Blocos» se chamava «Cards» até a 0.1.22) em vez de árvore de nós.
- **Card** — desde a 0.1.23, um REGISTRO de uma lista do JSON na vista de cards da grade (`grid/CardGrid.jsx`, DEC-020). O layout de seções que tinha esse nome é «Blocos».
- **ArrayTable** — componente do JsonViewer que mostra um array de objetos como tabela. Desde 0.1.13 usa o `DataGrid` (DEC-014): sem paginação, rola por dentro, ordena pelo cabeçalho, célula selecionável.
- **RowDetailModal** — overlay do `ArrayTable` com o registro completo, campo por campo. Desde 0.1.13 abre pelo **número da linha** (clique ou Shift+Enter, DEC-014); edita com `<textarea>` para string e `<input>` para number/boolean/null.
- **`ROW_CLICK_DELAY`** *(até 0.1.12)* — atraso de 220 ms do clique na linha antes de abrir o modal, para o duplo clique poder cancelar (DEC-010). Saiu na 0.1.13: o modal abre pelo número da linha (DEC-014).
- **`commitValue`** — função do `CsvViewer.jsx` que grava uma célula no `data` original pelo índice; desde a 0.1.12 a navegação por Tab mora no `DataGrid` (o antigo `commitAndMove` saiu).

## Arquiteturas / módulos
- **AppContext** — Context + Provider em `src/context/AppContext.jsx`. Contém todo o estado da aplicação. Viewers e editors não gerenciam estado de arquivo próprio — apenas estado de UI local (editCell, search, scale, etc.).
- **ViewerRouter** — `src/components/ViewerRouter.jsx`. Lê `activeFile.ext` + `activeMode` e monta o componente correto via `React.lazy + Suspense`.
- **tiptap-markdown** — Extensão community do Tiptap que adiciona serialização Markdown↔Tiptap bidirecional. Saída MD via `editor.storage.markdown.getMarkdown()`.
- **Design tokens** — variáveis CSS em `:root` em `App.css` (ex: `--accent`, `--border`, `--font-mono`). Usadas via `var(--token)` em todos os `style={{}}` inline dos componentes.
- **CEREBRO.md** — arquivo de instrução do assistente (regras de comportamento, ritual de turno, gatilhos). Vive em `meta/`. Renomeado de CLAUDE.md em 2026-06-25.
- **GitHub Actions** — pipeline de CI/CD do GitHub que roda `.github/workflows/deploy.yml` a cada push na main. Faz o build do Vite e publica o `dist/` no GitHub Pages automaticamente, sem necessidade de build local ou push manual.

## Kit de Contexto e modo Code (termos de processo, não do produto)
- **KCM** — "Kit de Contexto Universal" — o conjunto de templates que originou `CEREBRO.md` e os demais arquivos de `meta/`. Evolui com o tempo; quando atualizado, chega à pasta-pai como `AAMMDD-kcm-update-vX.Y.Z/` (ver DEC-009 e DEC-011).
- **template-update** — sufixo usado nos arquivos que representam a versão NOVA de um template do KCM, trazida para comparação com a versão em uso no projeto. Não são para uso direto — servem de referência para mesclar mudanças. O `_UPDATE-MANIFEST.md` do pacote dá o destino real de cada um, as linhas revogadas e o carimbo de modos.
- **Raia** — quem faz o quê: **chat** (planejamento — grava código e documentos na pasta, no método C) e **Claude Code** (execução — confere, build, commit/push quando a WO se paga). A divisão está em DEC-011 e, desde 2026-12-01, em DEC-016.
- **Método C** — forma de trabalho adotada em 2026-12-01 (DEC-016): o chat grava tudo por troca exata; a WO só existe quando se paga (build que o chat não roda, git arriscado, lote grande, `.claude/`) e só confere e publica; fora disso, o dono cola um bloco de git. Contraste: a forma «edições» (âncora + texto que o Code posiciona), usada da wo0001 à wo0015.
- **WO de conferência** — WO do método C («**Forma:** conferencia»): primeira linha com o motivo de se pagar, inventário (arquivo, `+/−` do `numstat`, fim de linha, `sha1sum`) e o commit exato; o Code confere e publica, sem escrever em doc.
- **Troca exata** — gravação do chat num arquivo que já existe: âncora contada (1 ocorrência) sobre o arquivo lido do disco no turno, no fim de linha dele; nunca regerar o arquivo inteiro.
- **WO (work order)** — instrução de APLICAÇÃO escrita pelo chat em `meta/workorders/AAMMDD-woNNNN-desc.md` (âncora literal + texto exato); o Code só posiciona. Numeração sequencial global; modelo em `meta/workorders/_TEMPLATE.md`. Spec diz O QUE construir; WO diz COMO aplicar.
- **`/apply-wo` · `/wrap` · `/sondar`** — skills do Claude Code em `.claude/skills/`: aplicar uma WO (na forma «conferência», do método C: confere inventário, `sha1sum` e diff, roda o build e publica, sem escrever em doc; na forma «edições», âncora exata ou PARA e reporta) · fechar a tarefa (no método C só confere, commita, empurra e relata; na forma «edições», STATUS rolante e DECISIONS que só cresce) · exploração sem hipótese prévia (devolve candidatos, nunca veredito).
- **Relatório de trabalho** — `../AAMMDD-HHMM-code-fileview-<ato>-<alvo>.txt`, na pasta-pai (fora do Git), que o Code grava ao fechar cada tarefa. `<ato>` ∈ apply · wrap · probe · explore.
- **`INSTRUCOES-DO-PROJETO.md`** — fonte das Instruções do Projeto, na raiz do repo; o painel do claude.ai é cópia colada à mão. Teto: 7.600 caracteres com o modo Code.
- **FlatDrop / `_MANIFEST_*.md` / `_TREE_*.md`** — ferramenta do usuário que achata o repositório para subir no Projeto do claude.ai e gera um manifesto e uma árvore. Desde 2026-11-10 é **canal de reserva** (o chat trabalha direto na pasta); o `.flatdropignore` deixa `logs/*` e as WOs de fora.
- **HANDOFF-BRIEF** — `AAMMDD-HANDOFF-BRIEF.md`: atalho de arranque para uma conversa nova, nunca versionado. Se divergir dos docs de `meta/`, valem os docs. Depois de absorvido, vai para `zz_notas-arquivadas/`.
- **ASU (histórico)** — "Atualizador Automático de Scripts": ferramenta de patches `.yaml` (`AAMMDD-asuNNNN.yaml`; estratégias `replace_file`, `replace_context_block`) usada em todas as mudanças de código de 2026-06-27 a 2026-11-07. **Desligada em 2026-11-10 (DEC-011).** Armadilhas e convenções: HISTORY.md §5.

## Comandos
- `npm run dev` — servidor de desenvolvimento em `http://localhost:5173`
- `npm run build` — bundle otimizado em `dist/` (para deploy)
- `npm run preview` — serve o build localmente antes de deploy
- `npm install --legacy-peer-deps` — se houver conflito de peer deps entre pacotes Tiptap
- `/apply-wo meta/workorders/<arquivo>.md` — no Claude Code: aplica uma WO
- `/wrap` — no Claude Code: fecha a tarefa (STATUS/DECISIONS, log, commit, push)

## Deploy no GitHub Pages (passo a passo)
1. Garantir que `vite.config.js` tem `base: './'`.
2. Adicionar `.github/workflows/deploy.yml` ao projeto.
3. No GitHub: **Settings → Pages → Source → selecionar "GitHub Actions"** (não branch).
4. Fazer push das mudanças para `main`.
5. Aguardar o Actions terminar (aba Actions no GitHub).
6. O app fica em `https://usuario.github.io/nome-do-repo/`.
7. **Se ficar em branco mesmo com o Actions verde:** o Pages pode ter travado numa versão de cache antiga. Alternar Settings → Pages → Source de "GitHub Actions" para "Deploy from a branch" e IMEDIATAMENTE de volta para "GitHub Actions" força um novo ciclo. Depois disparar `workflow_dispatch` manual na aba Actions.

## Identificadores
- **FIX-N** — bug grave registrado em DECISIONS.md (FIX-001 = PDF ArrayBuffer, FIX-002 = CSV filtered edit)
- **DEC-N** — decisão de arquitetura em DECISIONS.md (DEC-007 = GitHub Pages + Actions, DEC-008 = UX de tabelas grandes, DEC-009 = adoção da atualização do KCM + nomenclatura ASU, DEC-010 = debounce clique × duplo clique no ArrayTable, DEC-011 = migração ASU → modo Code)
- **woNNNN** — número sequencial global de WO em `meta/workorders/` (a primeira é `wo0001`, de 2026-11-10)
- **F1, F2…** — fases do ROADMAP
