# CHANGELOG

> Formato: [Keep a Changelog](https://keepachangelog.com/pt-BR/) + [SemVer](https://semver.org/lang/pt-BR/).
> Entradas novas no topo. Só o que foi de fato concluído/entregue.
> Nota: mudanças no sistema de documentação (`meta/`, CEREBRO.md, ASU) NÃO entram aqui — este arquivo é sobre o PRODUTO (Fileview), não sobre o processo de trabalho. Ver DECISIONS.md para decisões de processo (ex.: DEC-009).

---

## [Não lançado]

---

## [0.1.23] — 2026-12-26
### Adicionado
- **JSON, Formulário — vista de cards:** o botão «Tabela | Cards», no começo da barra de cada lista, mostra os mesmos registros como cards. Busca, filtros, ordem, grupos e totais valem nas duas vistas e não se perdem na troca.
- **O card** traz título, nº da linha e até 6 campos, escolhidos sozinhos; campo vazio não ocupa espaço, e texto longo corta em 2 linhas. **«Campos ▾»** troca o título e o que aparece.
- **Imagem no card**, só quando você escolhe o campo dela em «Campos ▾»: até lá, nenhum site é chamado.
- **Um clique (ou Enter) abre o registro completo**, e é lá que se edita. As setas andam entre os cards.
- **«Ordenar:» e «Filtrar ▾»** na barra dos cards, que não têm cabeçalho de coluna.

### Modificado
- **O layout «Cards» das seções agora se chama «Blocos».** É o mesmo layout; «Cards» passou a ser o nome dos registros.
- **Registro completo:** Esc fecha a janela (com um campo aberto, cancela só o campo).

### Corrigido
- **Registro editado na janela** que deixa de passar no filtro continua à vista, com o ponto âmbar; e, se muda de grupo, o grupo novo abre. Antes isso só valia para a edição na célula.
- **Com o registro completo aberto**, o teclado não mexe mais na tabela que está atrás.

---

## [0.1.22] — 2026-12-25
### Adicionado
- **JSON, Formulário — o arquivo que é uma lista de objetos abre como tabela**, na tela toda, com busca, filtros, ordem, grupos, totais, edição e registro completo. Antes, cada registro virava um bloco solto («0», «1», «2»…).
- **JSON, Formulário — lista dentro de um objeto** (`dados.pessoas`) aparece como tabela embaixo dos campos dele. Antes, só «[ 30 itens ]».

### Corrigido
- **JSON, layouts Tabs e Painel:** o filtro de uma tabela não passa mais para a tabela da outra seção.

---

## [0.1.21] — 2026-12-25
### Corrigido
- **Markdown, modo Editar: editar não apaga mais nada do arquivo.** A primeira tecla regravava o arquivo inteiro e perdia link, imagem, tarefa (`- [x]`), HTML, alinhamento de tabela e linhas de referência. Agora o que você não tocou sai exatamente como estava, e o bloco editado mantém tudo isso.
- **Editar mantém o formato do arquivo:** fim de linha do Windows, marcador de lista (`*`, `-`, `+`) e a quebra final.
- Desfazer até o começo volta ao arquivo idêntico, e o ● some.
- `a < b` dentro de código não vira mais `a &lt; b`, e palavra não gruda mais na de cima quando a linha quebra depois de um negrito, link ou código.

### Adicionado
- **Tarefas no Editar:** caixas para marcar com o mouse, Enter cria a próxima, e o botão ☑ passa a funcionar.
- **Links e imagens aparecem no Editar.** Clicar num link ali não sai da página.
- **Botão de link (🔗):** na barra, no menu que aparece ao selecionar texto, e com Ctrl+K. Cria, troca ou tira o link; `exemplo.com` ganha `https://` e e-mail ganha `mailto:`.
- **Sublinhado, destaque e cor são gravados** (como HTML, porque o Markdown não tem sintaxe para eles). Antes, os botões funcionavam na tela e sumiam ao salvar.
- HTML do arquivo (`<kbd>`, `<details>`, comentário) aparece no Editar como código, editável, sem rodar.

### Removido
- **Botões de alinhar texto do Editar:** mudavam só a tela; o Markdown não tem como guardar o alinhamento. O alinhamento das colunas de tabela continua.

---

## [0.1.20] — 2026-12-22
### Modificado
- **Markdown — links da Prévia** abrem em outra aba. Antes, o site tomava o lugar do FileView e os arquivos abertos se perdiam. Link para o próprio documento (`#secao`) continua na mesma.

### Segurança
- Atualizadas as cinco bibliotecas do produto com aviso de segurança: `papaparse` 5.7.2, `prosemirror-view` 1.45.0, `@tiptap/core` 2.27.3, `markdown-it` 14.3.4 e `linkify-it` 5.0.4 — colar conteúdo malicioso no Editar e arquivos feitos para travar a aba.

---

## [0.1.19] — 2026-12-22
### Adicionado
- **Markdown — copiar o bloco de código:** cada bloco da Prévia tem uma barra com o nome da linguagem e o botão «Copiar», que leva o bloco inteiro para a área de transferência.
- **Markdown — cores no código:** na Prévia e no Editar, para as linguagens mais comuns (js, ts, python, json, bash, sql, css, html…). Linguagem desconhecida ou bloco sem linguagem fica sem cores na Prévia.

### Modificado
- **Abrir vários arquivos de uma vez** deixa na frente o primeiro da lista (antes, o que terminasse de carregar por último), e as abas seguem a ordem da lista.

### Corrigido
- **Reabrir um arquivo que já está aberto** deixava a tela sem arquivo. Agora ele vem para a frente, com as edições que tiver.
- **Fechar um arquivo e abrir o mesmo de novo pelo botão** não fazia nada.
- **Arquivo que não dá para ler** (uma pasta solta, por exemplo) avisa em vez de sumir calado.

### Segurança
- **HTML dentro de um `.md`** não executa mais script na Prévia. Saem também `<iframe>`, `<style>` e `<form>`; o resto do HTML (cores, `<details>`, `<kbd>`, imagens) continua.

---

## [0.1.18] — 2026-12-22
### Adicionado
- **Grade (CSV e JSON) — agrupar:** a linha «Agrupar:», sempre à vista acima da tabela, agrupa por até 3 colunas; dá para fazer o mesmo no ▾ da coluna («Agrupar por esta coluna»). Cada grupo é uma linha com o valor e a contagem; clique recolhe ou abre, Alt+clique faz o nível inteiro, e há «Recolher tudo» e «Expandir tudo». Clique na pílula troca a coluna ou a ordem dos grupos (crescente, decrescente, mais linhas primeiro).
- **Totais:** no ▾ de uma coluna numérica, soma, média, mínimo ou máximo — na linha de cada grupo e na linha «Total geral», presa no pé da tabela. O número sai no formato da coluna (`43,25`). Texto numa coluna com total fica de fora e o total ganha um `*`.
- **«Só totais»:** esconde as linhas de dados e deixa o resumo.

### Modificado
- **Editar a coluna agrupada** leva a linha para o grupo novo, que abre, e a seleção vai junto.
- **CSV:** a barra de filtros fica sempre visível (antes só aparecia com filtro ligado).
- Agrupamento, recolhidos e totais ficam guardados por arquivo aberto, como os filtros.

### Corrigido
- **Teclado com a célula selecionada fora da tela** (escondida por um filtro): Delete apagava e digitar editava uma célula que não se via. Agora a tecla não faz nada nela.

---

## [0.1.17] — 2026-12-02
### Adicionado
- **Grade — padrões:** no ▾ de uma coluna de texto, a aba «Padrões» filtra palavra a palavra, sem acento e sem caixa: `aço` (a palavra inteira), `aço*` (começa), `*terra` (termina), `*metal*` (contém); vários termos têm de casar todos. Cada padrão anda inclui → exclui → neutro no clique (botão direito ao contrário); o neutro fica guardado sem filtrar. Padrão incluído soma com os valores incluídos (um OU outro).
- **Grade — faixa:** no ▾ de uma coluna numérica, a aba «Faixa» tem ≥ e ≤, aplicados na hora; célula vazia não passa enquanto houver faixa; texto que não é número fica com a borda vermelha e não filtra.
- **Chips** mostram padrões e faixa («valor: ≥ 10», «cidade: padrão alegr*», «sem *metal*»).

### Modificado
- **Número em formato pt-BR** (`10,5`, `1.234,56`, comum no CSV do Excel) passa a valer como número na faixa e na ordenação — antes `10,5` ordenava como texto e ficava antes de `7`.

---

## [0.1.16] — 2026-12-01
### Corrigido
- **CSV com `;` (Excel em pt-BR):** a primeira edição regravava o arquivo com `,` e punha aspas em `10,5`. Agora o separador do arquivo (`;`, `,`, tab) é mantido.
- **BOM UTF-8:** arquivo de texto que vinha com BOM (o Excel o põe no CSV) era salvo sem ele. Agora sai como entrou; valeu também para JSON, Markdown e os demais formatos de texto.

---

## [0.1.15] — 2026-12-01
### Adicionado
- **Abas — clique do meio fecha:** o botão do meio do mouse numa aba ou num item da barra lateral fecha o arquivo, como no navegador. Arquivo com alteração não salva pergunta antes, igual ao ✕.

---

## [0.1.14] — 2026-12-01
### Adicionado
- **Grade (CSV e JSON) — filtro por valores:** o ▾ de cada cabeçalho abre a lista dos valores da coluna, com a contagem de linhas que aparecem com os filtros das outras colunas e uma busca sem acento. Clique: inclui → exclui → neutro (botão direito ao contrário); «Incluir os mostrados», «Excluir os mostrados», «Limpar a coluna». Aplica na hora; mostra até 200 valores e pede para refinar a busca. Alt+↓ abre o filtro da coluna da célula selecionada.
- **Chips:** cada filtro ligado (e a busca do CSV) vira um chip acima da grade; clique reabre, ✕ tira, «Limpar filtros» tira todos. O ▾ da coluna filtrada fica destacado.
- **Ordenação em níveis:** Shift+clique no cabeçalho soma a coluna como próximo nível (até 3), inverte ou tira; o cabeçalho mostra ▲¹ ▼².
- **JSON — busca na tabela:** a tabela do Formulário ganha caixa de busca e a contagem «N / total linhas».

### Modificado
- **Linha editada fica à vista:** a linha que deixa de passar no filtro depois de editada continua na tela, com um ponto âmbar no nº, até o filtro ou a busca mudar. O «+ Linha» não limpa mais a busca nem os filtros: a linha nova aparece do mesmo jeito.
- **Filtros, busca e ordem guardados por arquivo aberto:** trocar de aba e voltar não perde mais nada disso; fechar o arquivo esquece.
- **Busca sem acento:** «sao» acha «São Paulo».

---

## [0.1.13] — 2026-11-25
### Modificado
- **JSON (Formulário) — tabela nova:** arrays de objetos usam a mesma grade do CSV. Sem paginação (a tabela rola por dentro, cabeçalho preso); clique no cabeçalho ordena; célula selecionada com teclado (setas, Enter/F2/digitar edita, Enter grava e desce, Tab avança, Esc cancela, Delete limpa).
- **JSON — registro completo:** abre pelo número da linha (clique) ou Shift+Enter, não mais pelo clique em qualquer ponto da linha (DEC-014). Depois de editar no registro, ele mostra o valor já gravado.
- **JSON — tipo na tabela:** valor que não serve ao tipo deixa o campo aberto com borda vermelha e o motivo ao passar o mouse; Delete num número ou true/false abre o campo vazio com o motivo.

---

## [0.1.12] — 2026-11-25
### Adicionado
- **CSV — célula selecionada e teclado:** clique seleciona; setas movem; Enter, F2 ou digitar começa a editar (digitar substitui o valor); no campo, Enter grava e desce uma linha, Tab grava e avança, Esc cancela; Delete limpa a célula.

### Modificado
- **CSV — grade nova (`DataGrid`, TanStack Table v8):** a largura das colunas é medida na abertura e não muda mais ao editar, filtrar ou ordenar.
- **CSV — ordenação:** célula vazia não vale mais 0 (antes se misturava aos números).

---

## [0.1.11] — 2026-11-23
### Adicionado
- **Desfazer e refazer por arquivo:** Ctrl+Z e Ctrl+Y (ou Ctrl+Shift+Z) e botões ↶ ↷ na barra das abas, até 50 passos por arquivo. A digitação no modo Texto vira um passo só. Com um campo em edição, vale o desfazer do campo; no Markdown em modo Editar, o do editor.

---

## [0.1.10] — 2026-11-17
### Adicionado
- **Fechar com alteração não salva pergunta antes:** o ✕ da aba e o da barra lateral pedem confirmação; fechar ou recarregar a aba do navegador mostra o aviso do navegador.
- **CSV — Desfazer exclusão de linha:** a exclusão usa um ícone de lixeira (o ✕ fica só para cancelar edição) e a barra mostra «Linha N excluída · Desfazer».

### Modificado
- **CSV — «+ Linha» com filtro ativo:** limpa o filtro e já abre a primeira célula da linha nova (antes a linha nova não aparecia).
- **CSV — ordenação:** o 3º clique no cabeçalho volta à ordem do arquivo.
- **CSV e JSON regravam no formato do arquivo:** mesmo fim de linha (LF ou CRLF), mesma quebra final e, no JSON, o mesmo recuo (tab ou N espaços). Antes qualquer edição reescrevia o arquivo inteiro.

---

## [0.1.9] — 2026-11-17
### Corrigido
- **JSON — edição que não serve ao tipo não grava mais (FIX-004):** «abc» num número virava `null` (e o campo nunca mais voltava a ser número), vazio virava `0`. Agora o campo fica aberto com borda vermelha e o motivo ao passar o mouse; Esc cancela. `true`/`false` aceitam maiúsculas. Um `null` passa a aceitar qualquer valor (número, true/false ou texto).
- **JSON — chave com ponto no nome** (ex.: `"config.tema"`) **passa a ser editável (FIX-004):** antes a edição sumia sem aviso.
- **CSV — abrir uma célula não rearranja mais a tabela na horizontal (FIX-005):** o campo de edição fica por cima da célula, com a mesma largura, e o ✕ de cancelar ao lado.

---

## [0.1.8] — 2026-11-11
### Modificado
- **PDF no visualizador nativo do navegador (DEC-012):** o PDF abre dentro da aba do FileView num `<iframe>`, com o visualizador do próprio navegador — zoom (inclusive Ctrl+roda), busca, seleção de texto, impressão e miniaturas.

### Removido
- **`pdfjs-dist`** e o visualizador próprio por canvas (navegação de página, zoom 50%–300%, «Reset»/«Ajustar»). O zoom dele não funcionava: o canvas era esticado à altura do contêiner, e o tamanho na tela não mudava.

---

## [0.1.7] — 2026-11-11
### Corrigido
- **Abas compartilhavam a posição de rolagem e o estado de UI (FIX-003):** com dois arquivos do mesmo tipo abertos, rolar um fazia o outro abrir já rolado; o filtro e a ordenação do CSV e o zoom do PDF também passavam de um arquivo para o outro. Agora cada aba remonta o seu viewer. Efeito colateral aceito: voltar a uma aba reabre do topo e com filtro/zoom zerados.

---

## [0.1.6] — 2026-07-07
### Adicionado
- **CSV — navegação por Tab entre células:** durante a edição de uma célula, `Tab` confirma o valor e abre a célula seguinte para edição; `Shift+Tab` volta. Ao chegar na última/primeira coluna, pula para a primeira/última coluna da linha seguinte/anterior. A navegação segue a ordem **visível** da tabela (respeitando filtro e ordenação atuais), não a ordem crua do CSV — mesmo cuidado do FIX-002 aplicado agora também à navegação, não só à gravação.

---

## [0.1.5] — 2026-07-07
### Adicionado
- **JSON Formulário — edição inline no `RowDetailModal`:** o modal de registro completo (aberto ao clicar numa linha do `ArrayTable`) agora edita valores primitivos com duplo clique. Campos `string` usam `<textarea>` (Enter quebra linha, Esc cancela, blur confirma) — acomoda o caso de uso original do modal (texto longo). Campos `number`/`boolean`/`null` usam `<input>` com Enter confirmando, como o resto do projeto.
- **JSON Formulário — edição inline nas células do `ArrayTable`:** duplo clique numa célula da tabela edita direto, sem precisar abrir o modal. `path` resolvido via índice ORIGINAL da linha no array (não a posição pós-paginação).

### Corrigido / Decisão de interação
- **Conflito clique-abre-modal × duplo-clique-edita-célula (DEC-010):** clique simples numa linha do `ArrayTable` agora tem um pequeno atraso (220ms) antes de abrir o modal, para dar tempo do segundo clique de um duplo clique cancelar a abertura e iniciar a edição da célula em vez disso.

---

## [0.1.4] — 2026-07-07
### Adicionado
- **JSON Formulário — edição inline dos campos:** os campos primitivos renderizados por `Field` (usados nos 3 layouts — Cards, Tabs, Painel) agora são editáveis com duplo clique, no mesmo padrão já usado pela Árvore (input inline, Enter confirma, Esc cancela). Reaproveita o `handleUpdate` existente no componente principal do `JsonViewer` — o caminho (`path` dotted) é resolvido em `SectionContent` conforme a seção é um objeto (`chave.campo`) ou um valor solto no nível raiz (`chave`).

### Fora do escopo desta versão (registrado em IDEAS/STATUS)
- Edição inline dentro do `RowDetailModal` (registro completo do ArrayTable) continua pendente.
- Edição inline nas células do `ArrayTable` (tabela de arrays de objetos) continua pendente.

---

## [0.1.3] — 2026-07-01
### Corrigido
- **JSON Formulário — tabelas ilegíveis com colunas de texto longo:** colunas com strings longas (ex: `text_content` de páginas raspadas) esticavam a altura da linha e quebravam o layout. `ArrayTable` agora usa `table-layout: fixed` com largura fixa por coluna e truncamento de uma linha (`text-overflow: ellipsis`), com tooltip nativo (`title`) mostrando o valor completo ao passar o mouse.
- **JSON Formulário — tabela espremida em card estreito:** no layout Cards, uma tabela de 10+ colunas dentro de um card de 260px parecia vazia (só as 1-2 primeiras colunas visíveis). `CardLayout` agora dá largura total (`gridColumn: 1 / -1`) a seções que são arrays de objetos.

### Adicionado
- **JSON Formulário — paginação de tabelas:** arrays com mais de 20 itens são paginados (◀ ▶ + contador "linhas X–Y de Z"), evitando renderizar centenas de linhas de uma vez.
- **JSON Formulário — modal de registro completo:** clicar numa linha da tabela abre um modal mostrando todos os campos do registro sem truncamento, com quebra de linha preservada (`white-space: pre-wrap`) — resolve o caso de campos de texto longo que a tabela trunca.

---

## [0.1.2] — 2026-06-28
### Adicionado
- **JSON — modo Formulário:** novo modo de visualização (`form`) para arquivos `.json`. Cada chave de 1º nível vira uma seção. Conteúdo é renderizado como grid de campos rotulados (objetos), tabela automática (arrays de objetos com schema uniforme) ou lista de chips (arrays de primitivos).
- **JSON — sub-switcher de layout:** barra `Layout: Cards | Tabs | Painel` dentro do modo Formulário. Escolha persistida em `localStorage` (`fv-json-layout`). Cards = grade responsiva de cards; Tabs = aba por seção; Painel = navegação lateral.
- **App.jsx — `jsonModes`:** botão "Formulário" aparece na barra de abas apenas para `.json`. Formatos `yaml/yml/xml/toml/env` continuam com Árvore/Texto (sem Formulário, pois o parser é JSON-only).

### Alterado
- `src/App.jsx` — `jsonModes` separado de `structModes`; `.json` usa `jsonModes`, demais formatos estruturados usam `structModes`.
- `src/viewers/JsonViewer.jsx` — versão completa substituída; modo Árvore preservado integralmente; adicionados `FormView`, `CardLayout`, `TabLayout`, `PanelLayout`, `SectionContent`, `Field`, `TypedValue`, `ArrayTable`, `PrimitiveList`.

---

## [0.1.1] — 2026-06-25
### Corrigido
- **PDF (FIX-001):** `AppContext.openFile` converte ArrayBuffer em Blob URL antes de armazenar. `PdfViewer` passa a URL string para `lib.getDocument()`. PDF pode ser aberto, fechado e reaberto sem o erro `"ArrayBuffer at index 0 is already detached"`. `closeFile` revoga a Blob URL para evitar memory leak.
- **CSV (FIX-002):** `commitEdit` opera sobre o array `data` original via `__dataIdx` injetado em cada linha do `filtered`. Editar célula com filtro ativo não descarta mais linhas fora do filtro.
- **CSV:** adicionado botão visual ✕ para cancelar edição inline (`onMouseDown + preventDefault` para disparar antes do `onBlur`). Esc também funciona.
- **CSV:** adicionado botão "✕ limpar" no campo de filtro.
- **Deploy (DEC-007):** `vite.config.js` com `base: './'` — corrige página em branco no GitHub Pages.

### Adicionado
- `.github/workflows/deploy.yml` — GitHub Actions: build automático + deploy de `dist/` a cada push na main.

### Alterado
- Instrução do assistente renomeada de `CLAUDE.md` para `CEREBRO.md`.
- Documentação de contexto consolidada em `meta/` (duplicatas eliminadas).

---

## [0.1.0] — 2026-06-05
### Adicionado
- Viewer de Markdown com renderização via `marked` (GFM) — modo **Prévia**
- Editor WYSIWYG de Markdown via Tiptap v2 + `tiptap-markdown` — modo **Editar** — toolbar completa
- Modo **Fonte** (textarea dark) para Markdown
- Visualizador JSON: árvore colapsável, cores por tipo, edição inline de folhas, formatar/minificar
- Visualizador CSV: tabela com cabeçalho fixo, sort por coluna, filtro, edição inline, adicionar/deletar linhas
- Visualizador PDF: canvas via pdfjs-dist, navegação por páginas, zoom 50%–300%
- SourceEditor: textarea dark para .yaml, .yml, .xml, .svg, .txt, .env, .toml, .log e outros
- Sidebar, tab bar, seletor de modo, botão "Salvar ↓", drop zone global, multi-arquivo
- Fontes: Outfit + Space Mono via Google Fonts; design tokens como CSS vars em App.css
