# CONTEXT.md — FileView

> Arquivo **estável**. Lido ao abrir cada conversa para ambientar o assistente.
> Muda só em alteração estrutural (stack, arquitetura, nova armadilha descoberta).
> Revisão base de 2026-07-03, atualizada em 2026-11-07 (edição inline do JsonViewer, Tab do CsvViewer) e em 2026-11-10 (migração ASU → Code, DEC-011). Escrita com detalhe máximo propositalmente — é o handoff para uma conversa nova sem histórico.

> **Mudanças nesta revisão (2026-11-10):** (1) árvore do projeto atualizada — entram `CLAUDE.md`, `INSTRUCOES-DO-PROJETO.md`, `.claude/`, `.flatdropignore`, `meta/SPEC.md`, `meta/workorders/`; saem `meta/ASU/` (movido para fora do repo) e `meta/HISTORICO.md` (já apagado); (2) a seção «Sobre o sistema de documentação» foi reescrita para o modo Code; (3) as sub-armadilhas do ASU saíram daqui para HISTORY.md §5 (o ASU foi desligado, o conhecimento fica como histórico); (4) **«📁 Arquivos Críticos» veio do STATUS para cá** — é conhecimento estável, e o template do kit o põe no CONTEXT; (5) «sessão» → «conversa/dia» onde a frase manda fazer algo. **2026-11-11 (DEC-012):** PDF passa a abrir no visualizador nativo do navegador, num `<iframe>`; `pdfjs-dist` sai da stack (linha da tabela, árvore e armadilha #1 ajustadas). **2026-11-21 (merge do KCM v1.160.1):** nova seção «Build e validação (a rede deste projeto)»; a árvore ganha `LICENSE`, `meta/GUIA-DO-KIT.md`, `meta/SETUP.md` e `meta/analises/`. **2026-11-25 (fase 2b):** CSV passa a usar o `DataGrid` (seção «Como o CsvViewer e o DataGrid funcionam» reescrita); stack ganha `@tanstack/react-table`; árvore e Arquivos Críticos com o `DataGrid.jsx`. **2026-11-25 (fase 2c):** `ArrayTable` reescrito no `DataGrid` (itens 4–5 do Modo Formulário), sem paginação nem `ROW_CLICK_DELAY`; Arquivos Críticos atualizados. **2026-12-01 (fase 3a, wo0014):** filtro por valores no ▾ do cabeçalho, chips, ordenação em níveis, linha «à vista» e estado da grade por arquivo aberto (DEC-015) — árvore com `src/components/grid/filter.js`; `gridStateRef` na seção do AppContext; seção do CsvViewer/DataGrid e Arquivos Críticos atualizados; linha da stack com as facetas em uso.

---

## Visão Geral
FileView é um visualizador e editor de arquivos que roda **100% no browser, sem servidor** (SPA client-side puro). Resolve o problema de abrir arquivos de desenvolvimento (`.md`, `.json`, `.csv`, `.pdf`, configs) com uma experiência visual adequada — sem precisar do VS Code e sem ver sintaxe bruta. O Markdown renderiza como o Claude renderiza (bonito, com preview real); o JSON vira árvore interativa OU formulário visual (cards/tabs/painel); o CSV vira tabela editável tipo planilha; o PDF abre no visualizador nativo do navegador, dentro da aba do FileView (DEC-012).

O projeto nasceu de uma análise de viabilidade (2026-05, ver HISTORY.md seção 1) que constatou: não existe ferramenta gratuita e open-source que combine essas capacidades numa interface só com boa usabilidade. Cada peça (marked, Tiptap, pdfjs-dist, Papa Parse) já existe isoladamente e é madura; o valor do projeto é a integração + a UX.

## Stack Tecnológica

| Camada | Escolha | Versão | Por quê (ver DECISIONS.md para o raciocínio completo) |
|---|---|---|---|
| Linguagem | JavaScript (JSX) | — | Sem TypeScript por ora — DEC-001, revisitar na F3 |
| Framework | React | ^18.3.1 | — |
| Build tool | Vite | ^5.4.10 (dev) / v5.4.21 (build no CI) | Dev server instantâneo, lazy loading nativo — DEC-001 |
| Editor WYSIWYG | Tiptap v2 + extensões | ^2.10.3 | Engine ProseMirror, mesmo stack do Notion/Linear — DEC-002 |
| Serialização MD↔Tiptap | `tiptap-markdown` | ^0.8.10 | Extensão community, cobre o caso sem custo — DEC-002 |
| Renderização MD (view-only) | `marked` | ^13.0.3 | GFM ativado |
| Limpeza do HTML do MD | `dompurify` | ^3.5.2 | Todo HTML da Prévia passa por ele antes da tela — DEC-018 |
| PDF | visualizador nativo do navegador (`<iframe>` com a Blob URL) | — | Desde 0.1.8 (DEC-012): zoom, busca, seleção de texto e impressão vêm do navegador. Até 0.1.7 era `pdfjs-dist` desenhando em canvas. Só leitura, DEC-004 |
| CSV | `papaparse` | ^5.4.1 | Parser mais robusto do JS, zero dependências |
| Tabela (lógica) | `@tanstack/react-table` | 8.21.3 | Headless: ordenar (em níveis), filtrar e facetas (desde 0.1.14); agrupar é nosso, `grid/group.js`; o visual é nosso — DEC-013 |
| Syntax highlight | `lowlight` | (via Tiptap) | Nos blocos de código do editor MD e, desde 0.1.19, da Prévia (cores em `App.css`, classes `.hljs-*`) |
| Ícones | `lucide-react` | ^0.462.0 **fixado** | Versões novas renomeiam ícones — armadilha #4 |
| Fontes | Outfit (UI) + Space Mono (código) | via Google Fonts | — |
| Deploy | GitHub Pages via GitHub Actions | Node 24 no runner | `npm run build` → `dist/` → Actions publica — DEC-007 |

`devDependencies`: `@vitejs/plugin-react` ^4.3.1, `vite` ^5.4.10.

## Build e validação (a rede deste projeto)
- **Rede automática:** `npm run build` (Vite) — devolve código de saída; é a única. **Suíte de testes no repositório: nenhuma ainda.** O chat tem uma bateria jsdom fora do Git, em `../testes-jsdom-chat/` (`preparar.sh` monta, `rodar.sh` roda; 298 verificações em 2026-12-25, com a 0.1.21; o modo Editar roda à parte, por `build3.sh`).
- **Linha de base:** nenhuma.
- **Na tela, pelo dono:** o roteiro que o chat entrega junto de cada WO de código — cada item diz o que se vê quando está certo. Arquivos de teste prontos em `../261112-roteiro-teste/` (fora do repo).
- **O que o ambiente do chat não roda:** a interface (navegador) e o `npm run build` do repo (o `node_modules` é do Windows). No lugar: o chat simula a WO numa cópia a partir do texto dela, confere a sintaxe JSX com um esbuild instalado na VM e roda a lógica pura em node; o build de verdade é do Code.

## Estrutura do Projeto (árvore real e completa)

```
fileview/
├── package.json
├── package-lock.json
├── vite.config.js              # base: './' obrigatório para GitHub Pages — DEC-007
├── index.html                  # <div id="root"> + <script src="/src/main.jsx">
├── README.md
├── LICENSE                     # MIT (2026-11-21)
├── .gitignore
├── .flatdropignore             # canal de reserva (FlatDrop): o que NÃO sobe ao Projeto do Claude
├── CLAUDE.md                   # guia raiz do Claude Code (build, convenções, push, relatório)
├── INSTRUCOES-DO-PROJETO.md    # FONTE das Instruções do Projeto (o painel do claude.ai é cópia)
├── .claude/
│   ├── settings.json           # permissões do Claude Code (inclui additionalDirectories "../")
│   └── skills/                 # /apply-wo · /wrap · /sondar (SKILL.md cada)
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions: npm ci && npm run build → dist/ → Pages. Node 24.
├── meta/                       # documentação de contexto — sobe INTEIRA no conhecimento do Projeto Claude
│   ├── CEREBRO.md               # regras de comportamento do assistente (fonte da verdade; Instruções do Projeto são a versão curta)
│   ├── CONTEXT.md                # este arquivo
│   ├── STATUS.md                  # estado atual (rolante)
│   ├── DECISIONS.md                # decisões (DEC) e bugs graves (FIX)
│   ├── CHANGELOG.md                 # histórico de versões (SemVer)
│   ├── IDEAS.md                       # segundo cérebro
│   ├── ROADMAP.md                     # plano por fases
│   ├── GLOSSARY.md                     # termos do projeto
│   ├── HISTORY.md                       # conhecimento consolidado — renomeado de HISTORICO.md em 2026-07-03
│   ├── LOG-TEMPLATE.md                  # molde do log do dia (referência fixa)
│   ├── GUIA-DO-KIT.md                   # referência do kit (do KCM, substituído inteiro a cada update)
│   ├── SETUP.md                         # ambiente para o humano: instalar, rodar, o que já deu errado
│   ├── analises/                        # análises AAMMDD-ANALISE-<tema>.md (+ _TEMPLATE.md)
│   ├── SPEC.md                            # modelo de spec de feature (o QUÊ); specs reais nascem em specs/ sob demanda
│   └── workorders/                        # WOs AAMMDD-woNNNN-desc.md (o chat autora, o Code aplica)
│       └── _TEMPLATE.md                   # modelo de WO
├── logs/                        # logs do dia — vivem no Git, NÃO sobem no conhecimento do Projeto (lidos sob demanda)
│   ├── 2026-06-05.md
│   ├── 2026-06-25.md
│   ├── 2026-06-28.md
│   ├── 2026-07-01.md
│   ├── 2026-07-03.md
│   ├── 2026-07-07.md              # 3 conversas no mesmo dia (ASU 0001–0003)
│   ├── 2026-11-07.md              # handoff (preparação de transferência de conversa)
│   └── 2026-11-10.md              # merge do KCM v1.135.0 + migração ASU → Code
└── src/
    ├── main.jsx                   # ReactDOM.createRoot + <App/> dentro de <React.StrictMode>
    ├── App.jsx                     # layout: <Sidebar/> + tab bar + mode switcher + <ViewerRouter/>; define mdModes/structModes/csvModes/jsonModes
    ├── App.css                      # TODOS os design tokens (CSS vars) + .md-output + .tiptap-editor; nada de CSS Modules
    ├── context/
    │   └── AppContext.jsx             # PEÇA CRÍTICA — única fonte de verdade do estado (ver seção dedicada abaixo)
    ├── components/
    │   ├── Sidebar.jsx                  # lista de arquivos abertos, botão abrir, drop hint lateral, indicador dirty
    │   ├── DataGrid.jsx                  # grade compartilhada (TanStack Table v8): ordenar, filtrar, seleção por teclado, edição por cima da célula
    │   ├── grid/
    │   │   ├── group.js                  # motor de agrupar (fase 4): árvore de grupos, totais e formato do total — sem DOM
    │   │   ├── GroupBar.jsx              # linha «Agrupar:» (pílulas, «+», Só totais, Recolher/Expandir tudo)
    │   │   ├── card.js                   # regras dos cards (fase 5b), sem DOM: título e campos automáticos, texto, o que é imagem, setas
    │   │   ├── CardGrid.jsx              # desenho dos cards e dos grupos na vista de cards; só desenho e setas
    │   │   ├── CardBar.jsx               # «Tabela | Cards», «Ordenar:», «Filtrar ▾», «Campos ▾»
    │   │   ├── ui.js                     # peças que os painéis da grade dividem (posição, moldura, fechar ao clicar fora)
    │   │   └── filter.js                 # motor ÚNICO de filtro da grade: fold (sem acento), valores, padrões palavra a palavra, faixa (`parseNum`, aceita pt-BR) — DEC-015
    │   ├── DropZone.jsx                  # tela de boas-vindas quando nenhum arquivo está aberto (drag-and-drop + click)
    │   └── ViewerRouter.jsx               # decide viewer/editor por `ext` + `mode`, via React.lazy + Suspense
    ├── viewers/
    │   ├── MarkdownViewer.jsx              # HTML do renderMarkdown.js numa div .md-output; o clique do «Copiar»; read-only
    │   ├── renderMarkdown.js               # marked + cores (lowlight) + DOMPurify → HTML limpo; o ÚNICO caminho de Markdown para a tela (DEC-018)
    │   ├── JsonViewer.jsx                    # O ARQUIVO MAIS COMPLEXO do projeto — árvore + FormView completo (ver seção dedicada)
    │   ├── CsvViewer.jsx                       # CSV: parse/serialize no formato original, barra (filtro, + Linha, Desfazer); a tabela é o DataGrid
    │   └── PdfViewer.jsx                         # <iframe> com a Blob URL — o navegador renderiza (DEC-012); sem biblioteca de PDF
    └── editors/
        ├── MarkdownEditor.jsx                    # Tiptap WYSIWYG completo: toolbar + BubbleMenu flutuante
        ├── markdownExtensions.js                 # o que o Editar conhece: link, imagem, tarefa, tabela, HTML cru, texto — ler e escrever (DEC-019)
        ├── preserveSource.js                     # bloco intacto sai byte a byte como no arquivo (DEC-019)
        ├── LinkPopover.jsx                      # painel do link (🔗, Ctrl+K): criar, trocar, tirar; completa o endereço
        └── SourceEditor.jsx                        # textarea dark monospace; usado como "Fonte"/"Texto" para todo formato de texto
```

## Como o AppContext funciona (CRÍTICO — não mexer sem ler isto inteiro)

`AppContext.jsx` é a **única fonte de verdade**. Nenhum viewer/editor guarda estado de arquivo — só estado de UI local (ex: `editCell`, `search`, `scale`, `page`, `selectedRow`).

**Estado (via `useState` dentro do `AppProvider`):**
- `files` — array de objetos `{ id, name, ext, content, originalContent, isDirty, size }`.
  - `id` = `` `${file.name}-${Date.now()}` `` — string única por sessão de abertura.
  - `ext` = extensão em minúsculo, sem o ponto (`"json"`, `"md"`, etc.), extraída de `file.name.split('.').pop().toLowerCase()`.
  - `content` — **para a maioria dos formatos é uma STRING de texto** (decodificada dos bytes com `TextDecoder` — desde 0.1.16, FIX-006; antes `file.text()`, que descarta o BOM). **Para PDF é uma BLOB URL** (string tipo `blob:http://localhost:5173/uuid`), NUNCA um ArrayBuffer — ver armadilha #1 / FIX-001 abaixo, é o bug mais caro do projeto até agora.
  - `bom` — `true` se o arquivo de texto começava com o BOM UTF-8 (`EF BB BF`). O BOM não entra no `content` (os viewers nunca o veem; `JSON.parse` quebraria com ele); `saveFile` o devolve na frente (FIX-006).
  - `originalContent` — snapshot do `content` no momento da abertura; comparado com `content` atual para calcular `isDirty`.
  - `isDirty` — `content !== originalContent`. Controla o dot laranja na Sidebar/tab e a visibilidade do botão "Salvar ↓".
  - `size` — `file.size` em bytes, só para exibição (`fmt()` na Sidebar formata como B/KB/MB).
- `activeId` — string do `id` do arquivo atualmente em foco (ou `null` se nenhum arquivo aberto).
- `modes` — objeto `Record<id, 'preview'|'edit'|'source'|'view'|'form'>`. Um modo por arquivo, independente — trocar de arquivo preserva o modo de cada um (DEC-006).
- `gridStateRef` — ref (não estado) com a ordem, os filtros, a busca e o agrupamento de cada grade, por arquivo aberto (D3, DEC-015, desde 0.1.14). Chave = `${id}|csv` no CSV e `${id}|<caminho da seção em JSON>` no JSON. Exposto por `getGridState(chave)` (a grade lê só ao montar — ela remonta a cada aba, FIX-003) e `saveGridState(chave, parcial)` (mescla). `closeFile` apaga as chaves do arquivo; recarregar a página perde tudo (fora de escopo na spec 261130).

**Funções expostas via Context (todas memoizadas com `useCallback`):**
- `openFiles(lista)` — assíncrona (desde 0.1.19, FIX-007). Lê todos (`readFile`: PDF vira Blob URL; texto, bytes + BOM) e só então mexe no estado, de uma vez: os novos entram na ordem da lista, o de nome já aberto não duplica nem troca o conteúdo, e o **primeiro da lista** fica na frente. Modo inicial `'preview'` se `.md`, senão `'view'`. O que não deu para ler vira um aviso. `openFile(file)` = `openFiles([file])`. Quem trata o soltar dentro do App chama `stopPropagation` — o App também ouve, e abriria duas vezes.
- `closeFile(id)` — remove o arquivo do array. **Se for PDF, chama `URL.revokeObjectURL(content)` antes** — senão a Blob URL vaza memória permanentemente (o browser nunca libera sozinho). Reatribui `activeId` para o vizinho (arquivo anterior no array, ou o primeiro se era o primeiro).
- `updateContent(id, newContent)` — usado por TODOS os editors/viewers editáveis. Atualiza `content` e recalcula `isDirty` na mesma chamada.
- `saveFile(id)` — cria um `Blob` do `content` atual, gera URL temporária, dispara `<a download>` clicado via JS, revoga a URL, e marca `isDirty: false` + `originalContent: content` (o arquivo "salvo" vira o novo baseline). PDFs não têm save (são read-only, DEC-004) — a função retorna cedo se `file.ext === 'pdf'`.
- `setMode(id, mode)` — troca o modo de exibição de um arquivo específico.
- `setActiveId(id)` — usado pela Sidebar (clique num item) e pelas tabs (clique numa aba) para focar outro arquivo.

**`ViewerRouter.jsx`** lê `activeFile.ext` + `activeMode` e decide qual componente lazy-carregar:
```
.md    → preview:MarkdownViewer | edit:MarkdownEditor | source:SourceEditor
.pdf   → sempre PdfViewer (não tem modo — só um componente)
.csv   → source:SourceEditor | (padrão) view:CsvViewer
.json/.yaml/.yml/.xml/.toml/.env → source:SourceEditor | (padrão) view:JsonViewer
  (dentro do JsonViewer, o PRÓPRIO componente decide Árvore vs Formulário via `activeMode === 'form'`)
outros (.txt/.svg/.log/etc.) → sempre SourceEditor
```

## Como o JsonViewer funciona (CRÍTICO — arquivo mais complexo do projeto)

`src/viewers/JsonViewer.jsx` tem DOIS modos completamente diferentes, escolhidos por `activeMode`:

### Modo Árvore (`activeMode === 'view'`, comportamento original desde a F1)
- `JsonNode` — componente recursivo. Cada objeto/array vira um nó colapsável (▾/▸ ao clicar no header), cada folha (string/number/boolean/null) é colorida por tipo via `TYPE_COLOR` e editável com **duplo clique** → vira um `<input>` → `Enter` confirma (`commitEdit`) ou `Escape` cancela.
- `handleUpdate(path, newVal)` no componente pai: recebe o `path` em LISTA de chaves (`["users", 0, "address", "city"]`; nunca texto pontuado, FIX-004), navega o objeto parseado até a penúltima chave, atribui o valor na última, e chama `updateContent` com `serializeLike` (mantém recuo, fim de linha e quebra final do arquivo).
- Toolbar tem botões **Formatar** (prettify com indent 2) e **Minificar** (sem espaços).
- Profundidade > 2 já nasce colapsada (`depth > 2` no `useState` inicial de `collapsed`) — evita árvores gigantes abrindo tudo de uma vez.

### Modo Formulário (`activeMode === 'form'`, adicionado em 0.1.2, refinado em 0.1.3)
Transforma o JSON num formulário visual. Pipeline:
0. **A raiz é uma lista de objetos** (`isArrayOfObjects(data)`, desde 0.1.22, DEC-020): não há seções. O `FormView` mostra um `ArrayTable` só, com `path={[]}` e `fill` (usa a altura toda, sem o teto de 420 px), e a barra «Layout:» não aparece. Lista vazia, misturada ou de valores soltos segue o caminho das seções.
1. `parseSections(data)` — pega as chaves de 1º nível do objeto/array raiz e vira uma lista de `{ key, value, type }`.
2. Para cada seção, `SectionContent` decide a renderização:
   - `type === 'object'` → grid de `Field` (label + valor colorido, `repeat(auto-fill, minmax(140px,1fr))`) e, embaixo, um `ArrayTable` para cada lista de objetos dentro dele, com `path` = `[seção, campo]` (desde 0.1.22). Lista mais funda que isso aparece só como «[ n itens ]».
   - `type === 'array'` E `isArrayOfObjects(value)` (todo elemento é objeto não-array) → `ArrayTable` (ver abaixo).
   - `type === 'array'` de primitivos → `PrimitiveList` (chips).
   - primitivo solto → `Field` único.
3. Três layouts alternativos para exibir as seções, trocáveis via sub-switcher `Layout: Blocos | Tabs | Painel` (persistido em `localStorage['fv-json-layout']`; «Blocos» grava `cards`, o nome que tinha até a 0.1.22):
   - **`CardLayout`** — grid responsivo (`minmax(260px,1fr)`). Seções que mostram tabela (`hasTable`: a lista, ou o objeto com lista dentro) recebem `gridColumn: '1 / -1'` — ocupam a linha inteira da grade em vez de ficar espremidas num card estreito (era o bug reportado em 2026-07-01: tabela de 10 colunas num card de 260px parecia vazia).
   - **`TabLayout`** — uma aba por chave de 1º nível.
   - **`PanelLayout`** — navegação lateral (148px) + conteúdo à direita. Nele e no `TabLayout`, o `SectionContent` leva `key={active.key}`: sem ela, o filtro de uma tabela passa para a da outra seção (FIX-008).
4. **`ArrayTable`** (desde 0.1.13, fase 2c — DEC-014): o array de objetos vai para o **`DataGrid`** (o mesmo do CSV; ver a seção abaixo).
   - `arrayKeys(arr)` — união de todas as chaves de todos os objetos (o schema pode variar entre itens); chave ausente num item aparece vazia e editar grava a chave nova naquele item.
   - O `ArrayTable` passa ao `DataGrid`: `toText` = `cellText` (null/ausente → vazio; objeto → JSON numa linha), `renderCell` = `TypedValue` (cor por tipo), `canEditCell` = só primitivo (`isEditablePrimitive`), `onOpenRow` = abre o modal, `maxHeight` = `TABLE_MAX_HEIGHT` (420 px — rola por dentro, cabeçalho preso). **Sem paginação** (a de 20 em 20 saiu na DEC-014).
   - Gravação: `commitCell(idx, col, texto)` → `parseEditedValue(original, texto)`; inválido devolve `{ ok: false, error }` e a grade mantém o campo aberto (FIX-004); válido chama `onUpdate([...path, idx, col], valor)` com `idx` = índice ORIGINAL no array (FIX-002).
   - **`RowDetailModal`** abre pelo **número da linha** (clique ou Shift+Enter na célula selecionada). O modal recebe `value[openIdx]` a cada render: depois de editar nele, mostra o valor gravado. Edita como antes: `string` em `<textarea>` (Enter = quebra de linha; Esc cancela; blur confirma), `number`/`boolean`/`null` com Enter confirmando.
5. **Edição inline** — todos os pontos de edição do Formulário (Field, células do `ArrayTable`, `RowDetailModal`) e a Árvore chamam o MESMO `handleUpdate(path, novoValor)`, com `path` em LISTA de chaves (FIX-004 — nunca texto pontuado).
   - `Field` (Blocos/Tabs/Painel): duplo clique → `<input>`; Enter confirma, Esc cancela.
   - Helpers: `isEditablePrimitive(v)` (só folha string/number/boolean/null edita) e `parseEditedValue(original, text)` (valida e devolve `{ ok, value }` ou `{ ok: false, error }`; `null` infere o tipo do que se digita).
   - `PrimitiveList` (chips de arrays de primitivos) continua SOMENTE LEITURA — ver IDEAS.

## Como o CsvViewer e o DataGrid funcionam (desde 0.1.12, fase 2b)

- **`CsvViewer.jsx`** cuida do que é do CSV: `Papa.parse(content, { header: true, skipEmptyLines: true })` → `{ data, headers }`; `serialize` regrava no formato original (separador `meta.delimiter` do Papa — `;`, `,` ou tab, FIX-006 —, fim de linha, quebra final, ordem das colunas — DEC-013); a barra (busca, contagem, «+ Linha») e o «Desfazer» da exclusão. A tabela em si é o `DataGrid`. Desde 0.1.14 a busca fica guardada por arquivo (`getGridState`) e o «+ Linha» não limpa mais a busca nem os filtros: a linha nova entra «à vista» (D2).
- **`src/components/DataGrid.jsx`** é a grade compartilhada pelo CSV e (desde 0.1.13) pelo `ArrayTable` do JSON. Ordenar e filtrar vêm do **TanStack Table v8** (`getSortedRowModel`, `getFilteredRowModel`); visual e teclado são nossos.
- **Identidade da linha = índice no `data` original** (`getRowId: (_, index) => String(index)`). Toda edição volta por `onCommit(índiceOriginal, coluna, valor)` — a regra do FIX-002, sem o antigo `__dataIdx`.
- **Seleção e edição guardam a identidade da célula** (`{ rowId, col }`), não a posição: ordenar ou filtrar não troca a célula selecionada. Teclado com a grade em foco: setas movem (ordem visível), Enter/F2 editam, tecla imprimível começa a editar substituindo, Delete limpa, Tab avança, Esc tira a seleção. No campo: Enter grava e desce, Tab grava e abre a próxima (na borda, fecha), Esc cancela, sair do campo grava. Ctrl+Z/Ctrl+Y não são tratados pela grade: seguem para o desfazer do arquivo (fase 2a).
- **Largura das colunas medida uma vez na abertura** (cabeçalho + até 200 linhas, piso 64 px, teto 320 px) e fixa depois, com `table-layout: fixed` + `<colgroup>`. O campo de edição vai por cima da célula e o ✕ fica fora (FIX-005; armadilha #5: o ✕ usa `onMouseDown` + `preventDefault`).
- **Ordenação:** as duas células numéricas (`parseNum`: `10.5`, `10,5`, `1.234,56` — desde 0.1.17) → por número; senão, por texto; vazio NÃO vale 0. Clique no cabeçalho: crescente → decrescente → sem ordem.
- **Filtro por valores (fase 3a, desde 0.1.14, DEC-015):** o ▾ de cada cabeçalho abre um painel (portal no `body`, posição fixa — não mexe na geometria) com os valores da coluna e a contagem com os filtros das OUTRAS colunas (`getFacetedUniqueValues`, calculado só ao abrir). A lista é congelada na abertura (só valores com contagem > 0, mais os já citados no filtro), ordenada por `compareText`, mostra até 200 e pede «refine a busca». Três estados por valor (clique: neutro → inclui → exclui; botão direito ao contrário). A condição `{ type: 'set', include, exclude }` vai em `columnFilters`; o `filterFn` e a busca usam o motor `src/components/grid/filter.js` sobre o texto da célula (`toText`), sem acento (`fold`). Chips na barra da grade: no CSV ela só aparece com filtro ligado; no JSON aparece sempre, com a busca e a contagem.
- **Padrões e faixa (fase 3b, desde 0.1.17):** o painel tem abas — «Valores» sempre; «Padrões» em coluna de texto; «Faixa» em coluna numérica (`isNumericColumn`: todo valor não vazio passa no `parseNum`, calculado ao abrir). A condição da coluna é uma só: `{ type: 'set', include, exclude, patterns: [{ text, state }], min, max }`. Regra no motor: excluído (valor ou padrão) sai sempre; havendo algo incluído (valor ou padrão), passa o que casa com um deles (OU); a faixa vale por cima (E) e vazio não passa nela. Padrão = palavra a palavra (`aço` inteira, `aço*` começa, `*terra` termina, `*metal*` contém; vários termos = E), sem acento e sem caixa. **Ativa × vazia:** `isActive` decide chip e destaque do ▾; `isEmpty` decide se a condição sai da lista — padrão neutro e faixa com texto inválido ficam guardados sem filtrar.
- **`parseNum` e a ordenação:** `1.234` sem vírgula vale 1,234 (o formato JS vence quando os dois servem). O descarte rápido (texto que não começa com algarismo, sinal ou ponto não é número) existe porque a ordenação chama `parseNum` duas vezes por comparação: sem ele, ordenar 50 mil linhas de texto dobrava de tempo `[medido pelo chat em 2026-12-02: 147 → 312 ms; com o descarte, 121 ms]`.
- **Ordenação em níveis:** Shift+clique soma nível (até 3; um 4º é ignorado — o TanStack descartaria o 1º), inverte ou tira; com mais de um nível o cabeçalho mostra ▲¹ ▼². O clique simples é tratado à mão (`onHeaderClick`): só a coluna clicada, crescente → decrescente → sem ordem. A opção do TanStack 8.21.3 é `maxMultiSortColCount`.
- **Linha «à vista» (D2):** a linha gravada (`commit`) ou criada pelo «+ Linha» (`editRequest`) entra em `pins` e passa em todos os filtros até o filtro ou a busca mudar — ou até o nº de linhas mudar (excluir, desfazer: a identidade é o índice). Fora do filtro, o nº da linha ganha um ponto âmbar. A busca vai ao TanStack como objeto `{ q, pins }`, sempre «ligada», para que trocar `pins` refaça o filtro.
- **Estado guardado (D3):** a grade recebe `initialState` (lido só na montagem) e devolve `onStateChange({ sorting, columnFilters[, search] })`. A busca é controlada por quem usa a grade (props `search` + `onSearchChange`, o CSV) ou é da própria grade (o JSON).
- **Teclado da 3a:** Alt+↓ abre o filtro da coluna da célula selecionada; Esc fecha e devolve o foco à grade. Ctrl+Z/Ctrl+Y continuam fora da grade.
- **Agrupar (fase 4, desde 0.1.18, DEC-017):** motor próprio em `grid/group.js`, sobre as linhas já filtradas e ordenadas pelo TanStack, em duas etapas: `buildTree` (lê as linhas) e `flatten` (lista plana `{kind:'group'|'row'}`; recolher só refaz esta). O `getGroupedRowModel` do TanStack foi medido e descartado: 94 ms × 10 ms em 1 nível, cerca de 1 s × 50 ms em 2 níveis, com 50 mil linhas `[medido pelo chat em 2026-12-22, contêiner, sem DOM]`. Chave do grupo = `JSON.stringify` do caminho `[[coluna, valor], ...]`.
- **`visible` × `items` × `visibleIds`:** `visible` = o que passa no filtro (contagem, totais); `items` = o que vai para a tela; `visibleIds` = só as linhas de dados na tela — o teclado anda por ela e assim pula grupos. Tecla com a célula selecionada fora de `visibleIds` não age nela.
- **Editar a coluna agrupada (D3):** `commit` anota a linha em `movedRef`; quando `rows` muda, `reveal` abre o caminho até ela. O destino só se conhece com o valor gravado, porque o JSON converte o tipo. Enter fica na célula; Tab segue na mesma linha. «+ Linha» também passa pelo `reveal` e sai do «Só totais».
- **Linha «à vista» com grupo:** entra na contagem e no total do grupo dela, como já entra no «N / total».
- **Totais:** `parseNum` do motor de filtro; vazio não conta; texto conta à parte e marca `*`. `numberStyle`/`formatTotal` seguem a coluna (vírgula, milhar, casas; média com pelo menos 2). A coluna com total alarga ao ESCOLHER o total, para o maior caber; editar e filtrar não mexem nela (FIX-005). Limite herdado do `parseNum`: `1.234` sem vírgula soma como 1,234.
- **Teto de 500 valores (`MAX_GROUP_VALUES`):** coluna acima dele não agrupa; se um filtro sai e a coluna agrupada passa do teto, o nível fica desligado (pílula riscada) até voltar a caber.
- **Cards (fase 5b, desde 0.1.23, DEC-020):** com a prop `cards` (só o `ArrayTable` passa; o CSV não tem registro completo), a barra troca entre a tabela e o `CardGrid`, que desenha os MESMOS `items`. Filtro, ordem, grupo e total continuam no `DataGrid`. Nos cards não há edição por tecla: `onOpenRow` abre o registro, com o índice ORIGINAL (FIX-002). Vista e escolhas (`view`, `card: {title, fields, image}`; null = automático) vão no `onStateChange`, por arquivo aberto.
- **Painel do ▾ nos cards** se ancora no botão «Filtrar ▾» (`filterBtnRef`), porque não há `<th>`.
- **`touched`:** registro editado fora da grade (no `RowDetailModal`) entra em `pins` e passa pelo `reveal`, como o editado na célula. Vale também na tabela.
- **Desenho de 200 em 200 cards** (`PAGE`), conforme se rola; selecionado longe é desenhado antes de rolar até ele. Com 10 mil registros, abrir os cards levou de 0,7 a 2,7 s e cada página nova, até 0,2 s; voltar à tabela, que desenha tudo, de 7 a 12 s `[medido pelo chat em 2026-12-26, Chrome no contêiner]`.
- **Imagem:** só do campo escolhido, só `https:`, `http:` e `data:image/` (`imageUrl`), com `no-referrer`. Nunca escolha o campo de imagem sozinho: o FileView não chama site nenhum ao abrir um JSON (D4).
- **Sem virtualização na tabela ainda:** todas as linhas visíveis vão para o DOM. 50 mil linhas (`../261112-roteiro-teste/teste-50k.csv`) abrem em poucos segundos e rolam sem travar `[relatado pelo dono, 0.1.12]`. Motor da 3a com 50 mil linhas, sem DOM: faceta do `id` 92 ms, filtro 25 ms, busca + filtro 149 ms `[medido pelo chat em 2026-12-01, contêiner]`.

## Como o MarkdownEditor funciona

- Tiptap `useEditor`: `StarterKit` (com **`codeBlock: false` obrigatório** — armadilha #3 — e sem `code`, `text` e `paragraph`, que são os nossos), `Markdown` (`tiptap-markdown`), as extensões de `markdownExtensions.js`, `Underline`, `TableRow`, `Highlight`, `Typography`, `Placeholder`, `TextStyle`+`Color`, `CodeBlockLowlight`.
- **O editor descarta o que não conhece** ao montar o documento. Formato novo de Markdown exige extensão com ida e volta em `markdownExtensions.js`, e uma linha no `corpus.md` da bateria.
- **`onUpdate` não usa o `getMarkdown()`**, que reescreve tudo: na 1ª edição, `captureSource` liga cada bloco de cima do documento (`transaction.before`) ao trecho do arquivo de onde veio; `serializePreserving` copia os intactos e só reescreve os editados. Funciona porque o ProseMirror mantém o MESMO objeto nos nós que não mudaram. Linha de referência (`[a]: url`) não vira bloco: mora no espaço entre eles.
- **HTML do arquivo nunca entra direto no editor**, apesar do `html: true`: tag desconhecida vira texto (`rawHtml`, `rawHtmlBlock`). Só passam `<u>`, `<mark>`, `<br>` e `<span>` de cor, que o editor escreve — só na forma exata, sem atributo a mais. **Nunca `innerHTML` num elemento da página com HTML vindo do arquivo:** use `DOMParser`, que é inerte (foi o que parou a 1ª tentativa da wo0023).
- O efeito que trocava o conteúdo ao mudar de arquivo saiu na 0.1.21: o `ViewerRouter` remonta por arquivo (FIX-003), e ele refaria o documento, soltando a ligação com o arquivo.
- `BubbleMenu` aparece ao selecionar texto, com botões rápidos (B/I/U/S/highlight) estilizados como popup escuro flutuante.
- Toolbar completa: seletor de heading (Parágrafo/H1-H4), negrito/itálico/sublinhado/tachado/highlight/código inline, transformação de caso (MAIÚSCULO/minúsculo via `textBetween` + `insertContentAt`), link (`LinkPopover.jsx`), listas (marcadores/numerada/tarefas), blockquote, code block, linha horizontal, tabela (inserir 3×3 + add col/linha + deletar, condicionais a `editor.isActive('table')`), color picker nativo (`<input type=color>`), desfazer/refazer.

## Convenções de Código
- Nomes de arquivos, funções e variáveis em **inglês**; comentários em **PT-BR**.
- Commits em PT-BR, imperativo curto, sem acentos quando destinados ao CMD do Windows (acentos corrompem no `git commit -m` do CMD).
- Estilo: **zero CSS Modules** — tudo em CSS vars globais (`App.css`, seção `:root`) ou `style={{}}` inline. Isso é deliberado, não preguiça — mantém os componentes autocontidos e fáceis de copiar/mover.
- TypeScript: não usado; reconsiderar na F3 (DEC-001).

## Armadilhas Conhecidas (as 6 que já morderam)

1. **PDF — guardar como Blob URL, nunca ArrayBuffer.** Origem (FIX-001, quando o PDF era desenhado por PDF.js v4): o `postMessage` com `transfer` para o worker **detachava** o ArrayBuffer do main thread, e reabrir o arquivo dava `"ArrayBuffer at index 0 is already detached"`. Desde 0.1.8 o PDF abre num `<iframe>` (DEC-012), que precisa de uma URL de qualquer jeito — a regra continua: `content` de PDF é sempre a Blob URL (string) criada em `openFile`, e `closeFile` a revoga com `URL.revokeObjectURL` (revogar antes de fechar deixa o iframe em branco). Se um dia o PDF voltar a ser desenhado por biblioteca, a armadilha do worker volta junto.

2. **CSV — editar enquanto filtrado.** As linhas visíveis são sempre DERIVADAS do `data`. Reconstruir o arquivo a partir delas descarta o que o filtro escondeu. Solução: a edição volta pelo índice ORIGINAL da linha (desde a 0.1.12, o `getRowId` do `DataGrid`; antes, um `__dataIdx` injetado em cada linha). Vale igual com ordenação e, na fase 4, com grupos. Ver FIX-002.

3. **Tiptap — StarterKit × CodeBlockLowlight.** `StarterKit` inclui um `codeBlock` padrão que colide silenciosamente com a extensão `CodeBlockLowlight` (sem highlight, sem erro visível, o editor simplesmente para de funcionar corretamente nos blocos de código). Obrigatório: `StarterKit.configure({ codeBlock: false })`.

4. **`lucide-react` — versão fixada em `^0.462.0`.** Versões mais novas às vezes renomeiam ícones exportados. Não fazer `npm update` cego nessa lib sem testar cada ícone usado no projeto.

5. **`onBlur` sempre dispara antes de `onClick` de um elemento vizinho.** Qualquer botão "cancelar" ao lado de um input que tem `onBlur={commit}` precisa usar `onMouseDown={e => { e.preventDefault(); cancel() }}` em vez de `onClick` — senão o cancelar nunca é alcançado, porque o blur já commitou primeiro. Usado no CSV (célula) e vale para qualquer editor inline futuro (JSON formulário, por exemplo).

6. **GitHub Pages — página em branco, duas causas sobrepostas.** (a) Sem `base: './'` no `vite.config.js`, o Vite gera URLs absolutas pros assets (`/assets/index.js`), que não existem quando o app é servido em `usuario.github.io/fileview/` (subpasta). (b) Se o GitHub Pages estiver configurado para servir direto de um branch/pasta com o CÓDIGO-FONTE (sem build), ele tenta entregar `.jsx` cru como se fosse HTML/JS — falha silenciosa, tela branca sem erro no console além de 404s de `/src/main.jsx`. **Solução completa:** `base: './'` + `.github/workflows/deploy.yml` fazendo o build no servidor do GitHub e publicando só o `dist/`, com Settings → Pages → Source = "GitHub Actions" (nunca "Deploy from a branch"). Se o Pages ficar preso numa versão de cache antiga mesmo após corrigir, alternar Source para "branch" e voltar para "GitHub Actions" força um novo ciclo de publicação. Ver DEC-007.

**Sub-armadilha de tabela HTML (dentro de DEC-008, não numerada como as 6 principais mas real):** `table-layout: auto` (o padrão do HTML) deixa o browser expandir colunas livremente para caber o conteúdo — isso é **incompatível** com `text-overflow: ellipsis`, que só funciona com `table-layout: fixed` + largura explícita por coluna. Vale lembrar em qualquer tabela HTML nova do projeto.

**Sub-armadilha de interação (DEC-010):** o DOM dispara `click` DUAS vezes antes do `dblclick`. Qualquer UI que combine "clique simples faz X" com "duplo clique dentro dele faz Y" precisa desambiguar (timer que o 2º clique cancela, ou outro gatilho para X). No `ArrayTable` era o `ROW_CLICK_DELAY`; saiu na 0.1.13, quando o registro completo passou a abrir pelo nº da linha (DEC-014).

**Sub-armadilha de leitura (FIX-006):** `Blob.text()` (e o `TextDecoder` padrão) DESCARTAM o BOM UTF-8 — é a regra do navegador, sem aviso. Quem precisa saber se havia BOM lê os bytes (`arrayBuffer()`) e olha os três primeiros. E o `Papa.unparse` usa `,` por padrão: sem `delimiter`, um CSV com `;` vira `,`.

## Sobre o sistema de documentação (meta/) e o modo de trabalho

Este projeto usa o **Kit de Contexto Universal (KCM)** para manter continuidade entre conversas (cada conversa nova começa sem memória; os arquivos em `meta/` são o "disco" persistente). O comportamento completo do assistente está em `meta/CEREBRO.md` — não repita aqui, é lido à parte.

**Modo Code desde 2026-11-10 (DEC-011), no método C desde 2026-12-01 (DEC-016)** — duas raias:
- **Chat (planejamento):** lê e grava direto na pasta do projeto pelo app desktop (pasta vinculada: a pasta-pai `fileview\`, que contém o repo). Grava **tudo o que entra no commit** — código e documentos, STATUS, DECISIONS, CHANGELOG e log inclusive —: arquivo novo inteiro, o que já existe por **troca exata** (âncora de ocorrência única, sobre o arquivo lido do disco no turno, no fim de linha dele). Código: testa numa cópia, com a bateria de `../testes-jsdom-chat/`. Git pelo chat é só leitura (`GIT_OPTIONAL_LOCKS=0`).
- **Claude Code (execução):** só quando a WO **se paga** (build `npm run build`, git arriscado, lote grande ou `.claude/`): aplica a WO de **conferência** (`/apply-wo`) — confere `git status`, `sha1sum` e `numstat` contra o inventário, lê o diff, roda o build, commita, empurra e relata em `../AAMMDD-HHMM-code-fileview-<ato>-<alvo>.txt`. Não escreve em doc: o achado vai no relatório, e o chat registra.
- **Sem WO** (mudança só de documento, sem `.claude/`): o chat entrega um bloco de git (`git -C "<pasta>"`, `add`/`commit`/`push` num bloco só) para o dono colar no CMD, e confere o commit no turno seguinte. A forma antiga («edições», âncora + texto que o Code posiciona) volta se o alarme do STATUS disparar.

O ASU (patches `.yaml`) foi usado de 2026-06-27 a 2026-11-07 e está desligado; o histórico e as armadilhas aprendidas estão em HISTORY.md §5. O FlatDrop (cópia achatada para o Projeto do claude.ai) virou **canal de reserva** — só para quando a conversa roda sem a pasta vinculada.

## 📁 Arquivos Críticos (não mexer sem contexto)
> Conhecimento estável — veio do STATUS em 2026-11-10.
- `src/viewers/renderMarkdown.js` — a limpeza (DOMPurify) é o ÚLTIMO passo, sobre o HTML inteiro; nada de HTML do arquivo vai para a tela por outro caminho (DEC-018). O `target="_blank"` dos links entra num gancho do próprio DOMPurify (`afterSanitizeAttributes`), por isso vale também para `<a>` escrito em HTML.
- `src/context/AppContext.jsx` — estado global; PDFs devem ser Blob URL, nunca ArrayBuffer.
- `src/editors/MarkdownEditor.jsx`, `markdownExtensions.js`, `preserveSource.js` — configuração Tiptap; `StarterKit.configure({ codeBlock: false })` obrigatório. Mexer aqui pode apagar conteúdo do dono em silêncio: rode `test-editar.jsx` e `test-editar-reais.jsx` (DEC-019).
- `src/App.css` — todas as CSS vars e classes `.md-output`/`.tiptap-editor`; mudança reflete em tudo.
- `src/viewers/JsonViewer.jsx` — Árvore + FormView (Blocos/Tabs/Painel) + `ArrayTable` (no `DataGrid` desde 0.1.13) + edição inline do Field e do `RowDetailModal`. `parseSections`/`SectionContent` compartilhados pelos 3 layouts; `handleUpdate` (no componente principal) é a mesma função para TODOS os pontos de edição, com o caminho em LISTA de chaves (FIX-004) e o índice ORIGINAL do array (FIX-002). `serializeLike` regrava no formato do arquivo (DEC-013).
- `src/components/DataGrid.jsx` — grade compartilhada (DEC-013). A edição volta pelo índice ORIGINAL da linha (FIX-002); a largura das colunas é fixa depois da abertura (FIX-005); Ctrl+Z não é tratado aqui (é do arquivo). Mexer aqui afeta o CSV e o JSON (rode os dois roteiros). Props opcionais que o JSON usa: `toText`, `renderCell`, `canEditCell`, `onOpenRow`, `maxHeight`; `onCommit` pode recusar com `{ ok: false, error }`. Desde 0.1.23: `cards` e `touched`. Desde 0.1.14: `search`/`onSearchChange` (busca controlada, o CSV), `initialState`/`onStateChange` (estado por arquivo, D3); o filtro passa SEMPRE pelo motor `src/components/grid/filter.js` — filtro novo (3b) entra lá, nunca num segundo motor (M8). Agrupar e totais moram em `src/components/grid/group.js`, sem DOM.
- `src/viewers/CsvViewer.jsx` — `serialize` preserva o formato do arquivo (DEC-013); `commitValue` grava no `data` cru pelo índice original.
- `vite.config.js` — `base: './'` obrigatório para GitHub Pages; não remover.
- `.github/workflows/deploy.yml` — pipeline de deploy automático; node-version 24; não remover. Push na `main` = produção.
- `meta/CEREBRO.md` — regras de comportamento; qualquer atualização do kit deve ser mesclada aqui, não sobrescrita.
- `.claude/` (`settings.json` e skills) — governa o Code. Nem o Code nem o chat gravam ali: o chat deixa o arquivo inteiro na pasta-pai (`AAMMDD-<nome>`), o dono copia com `copy /Y`, e a WO confere o `sha1` e versiona (regra do kit desde a v1.173.0).

## Contexto de Produto
- **Usuário-alvo:** desenvolvedor solo (o autor deste projeto) que lida com `.md`, `.json`, `.csv`, configs no dia a dia e quer uma experiência visual melhor que abrir esses arquivos crus no VS Code.
- **Dor que resolve:** abrir `.md` no browser e ver sintaxe crua; precisar de um app diferente para cada formato; editar um JSON ou CSV sem abrir o VS Code.
- **O que é sucesso:** abrir qualquer arquivo de texto/dados suportado e ter experiência visual imediata; editar e salvar sem fricção; hospedar gratuitamente (GitHub Pages) sem servidor.
- **O que o projeto deliberadamente NÃO é:** editor de código (sem LSP, sem Git, sem terminal integrado); ferramenta colaborativa (sem múltiplos usuários, sem sync); substituto do Word/Excel; app com backend/servidor/banco de dados; editor de CONTEÚDO de PDF (só visualização — ver DEC-004).
