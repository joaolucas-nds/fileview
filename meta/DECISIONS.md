# DECISIONS.md — Registro de Decisões

> Cresce devagar. Guarda o PORQUÊ — o que o código sozinho não conta.
> **DEC** = decisão de arquitetura/design · **FIX** = bug grave resolvido.
> Não reescreva entradas antigas; se superada, marque «SUPERADA por DEC-X» e adicione a nova.

---

## DEC-001 — React + Vite sem Next.js nem TypeScript
**Data:** 2026-06-05 · **Status:** aceita

### Contexto
Precisava de setup rápido para SPA 100% client-side, sem servidor, sem rotas de página.

### Decisão
React 18 + Vite 5, sem SSR, sem roteador de páginas, sem TypeScript inicial.

### Alternativas consideradas
- **Next.js** — overkill; SSR não faz sentido para tool local
- **CRA** — deprecated, lento, sem suporte ativo
- **TypeScript** — aumentaria fricção no estágio atual; revisitar na F3

### Consequências
Bundle simples, dev server instantâneo, lazy loading via `React.lazy` out-of-box.

---

## DEC-002 — Tiptap v2 como engine do editor Markdown WYSIWYG
**Data:** 2026-06-05 · **Status:** aceita

### Decisão
Tiptap v2 + extensão community `tiptap-markdown` para serialização MD↔Tiptap.

### Alternativas consideradas
- **Quill** — não serializa MD nativamente
- **Slate** — API de baixo nível; muito código para paridade de features
- **ProseMirror puro** — verboso; Tiptap é wrapper com DX superior
- **@tiptap-pro/extension-markdown** — pago; `tiptap-markdown` (community) cobre o caso

### Consequências
Toolbar completa via extensões prontas. **Constraint crítico:** `StarterKit.configure({ codeBlock: false })` obrigatório — omitir conflita silenciosamente com `CodeBlockLowlight`.

---

## DEC-003 — JSON viewer customizado (sem react-json-view)
**Data:** 2026-06-05 · **Status:** aceita

### Decisão
Componente `JsonNode` recursivo customizado em `JsonViewer.jsx`.

### Alternativas consideradas
- **react-json-view** — sem manutenção desde 2021, incompatível com React 18
- **jsoneditor-react** — wrapper jQuery-era, bundle pesado, difícil de estilizar

### Consequências
Controle total sobre design e comportamento; integrado ao design system.

---

## DEC-004 — PDF somente leitura
**Data:** 2026-06-05 · **Status:** aceita

### Contexto
PDF não tem estrutura de texto editável. Editar conteúdo existente exige engine proprietária paga.

### Decisão
PdfViewer é read-only. Sem aba "Editar" na UI para PDF. Funcionalidades futuras possíveis sem quebrar esta decisão: anotações overlay, merge/split, preencher formulários.

---

## DEC-005 — Lazy loading dos viewers via React.lazy
**Data:** 2026-06-05 · **Status:** aceita

### Decisão
`ViewerRouter` usa `React.lazy + Suspense` para cada viewer/editor — chunk separado por formato.

### Consequências
PDF.js (~2MB) só é baixado ao abrir o primeiro PDF. Trade-off: ~200ms de delay na primeira abertura de cada formato.

---

## DEC-006 — Modos de visualização independentes por arquivo
**Data:** 2026-06-05 · **Status:** aceita

### Decisão
`AppContext` guarda `modes: Record<id, string>` independente por arquivo. Trocar de arquivo preserva o modo de cada um.

---

## DEC-007 — Deploy no GitHub Pages via GitHub Actions
**Data:** 2026-06-25 · **Status:** aceita

### Contexto
O app ficava em branco no GitHub Pages por dois motivos sobrepostos: (1) sem `base: './'` no Vite, os assets têm URLs absolutas (`/assets/index.js`) que não funcionam quando o app é servido em subpasta (`/nome-do-repo/`); (2) servir o código-fonte diretamente sem build — o Pages tenta renderizar `.jsx` como HTML e falha silenciosamente.

### Decisão
Duas correções combinadas:
1. `base: './'` em `vite.config.js` — URLs relativas funcionam em qualquer caminho de deploy.
2. `.github/workflows/deploy.yml` — GitHub Actions faz `npm ci && npm run build` e publica apenas o `dist/` no Pages, nunca o código-fonte.

### Como configurar (uma vez por repositório)
1. Criar o arquivo `.github/workflows/deploy.yml` no projeto.
2. No GitHub: **Settings → Pages → Source → GitHub Actions** (não escolher "Deploy from a branch").
3. Fazer push. O Actions roda automaticamente e o app fica disponível em `https://usuario.github.io/nome-do-repo/`.

### Alternativas consideradas
- **`base: '/nome-do-repo/'`** — mais explícito, mas acopla o config ao nome do repo; `'./'` é mais portátil
- **Push manual do `dist/` para branch `gh-pages`** — funciona mas é manual e frágil
- **Pacote `gh-pages`** — automatiza o push mas ainda requer build local; Actions é mais limpo

### Consequências
A cada `git push` para `main`, o GitHub builda e deploya automaticamente. URL do deploy aparece no log do Actions e em Settings → Pages.

### Nota pós-implementação (2026-06-27)
Mesmo com `deploy.yml` correto e o build passando (verificado no log do Actions: "442 modules transformed... built in 4.21s"), o site continuou em branco por um período — causa: o GitHub Pages tinha ficado preso servindo o conteúdo de uma configuração anterior (cache/CDN antigo de quando talvez tenha sido testado "Deploy from a branch"). Console mostrava 404 em `/src/main.jsx` — sintoma de estar servindo o `index.html` do CÓDIGO-FONTE, não o `index.html` do `dist/` buildado. **Solução aplicada:** em Settings → Pages, alternar Source de "GitHub Actions" para "Deploy from a branch" e IMEDIATAMENTE de volta para "GitHub Actions", depois disparar `workflow_dispatch` manual na aba Actions. Isso forçou um novo ciclo de publicação e resolveu. Lição: se o site ficar em branco MESMO com o workflow verde, suspeitar de cache do Pages preso, não assumir que o workflow está errado.

---

## DEC-008 — Tabelas grandes: truncamento + paginação + modal de detalhe
**Data:** 2026-07-01 · **Status:** aceita; a paginação foi substituída pela DEC-014 (2026-11-25) — truncamento e modal continuam

### Contexto
O ArrayTable do JSON Formulário renderizava todas as linhas e colunas sem limite de largura. Com dados reais (162 linhas, 10 colunas, coluna `text_content` com centenas de caracteres por célula), o resultado era ilegível: linhas esticadas verticalmente pelo texto longo, e no layout Cards a tabela ficava espremida num card de 260px mostrando só 1-2 colunas.

Pesquisado o padrão usado por ferramentas profissionais de dados em tabela (Airtable, Notion database view, AG Grid, enterprise data tables): a combinação recorrente é truncamento de célula com ellipsis + paginação + expansão do registro completo ao clicar.

### Decisão
Três mudanças combinadas no `ArrayTable`:
1. `table-layout: fixed` + largura fixa por coluna (170px) + `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` em cada célula. Tooltip nativo via atributo `title` mostra o valor completo no hover.
2. Paginação client-side de 20 linhas por página (`ROWS_PER_PAGE`), com controles ◀ ▶ e contador de posição.
3. Clique na linha abre `RowDetailModal`: overlay com o registro completo, campo por campo, sem truncamento (`white-space: pre-wrap`).

No `CardLayout`, seções que são arrays de objetos (tabelas) ganham `gridColumn: 1 / -1` — ocupam a largura inteira da grade em vez de competir por espaço com cards de campos simples.

### Alternativas consideradas
- **Wrap de texto na célula (sem truncar)** — a linha cresce verticalmente sem limite; volta ao problema original com qualquer célula de texto longo
- **Virtualização de linhas (react-window)** — resolve performance de milhares de linhas, mas é complexidade desnecessária para o volume atual (centenas, não dezenas de milhares); paginação simples já resolve
- **Limitar colunas visíveis com seletor de colunas** — mais próximo de ferramentas como Airtable, mas é feature maior; fica registrado em IDEAS para o futuro

### Consequências
`ArrayTable` sempre renderiza no máximo 20 linhas × N colunas de uma vez, com altura de linha previsível. Arrays com uma única coluna de texto longo (o caso que gerou este DEC) ficam totalmente legíveis. Custo: o valor completo de uma célula exige um clique a mais (abrir o modal) — aceitável, pois a maioria das inspeções é por linha completa, não por célula isolada.

---

## DEC-009 — Adoção da atualização do Kit de Contexto Universal (KCM) de 2026-07-03
**Data:** 2026-07-03 · **Status:** aceita (pergunta em aberto resolvida em 2026-07-07; a parte de ASU foi substituída por DEC-011 em 2026-11-10)

### Contexto
O KCM — o kit de templates que gera e mantém `meta/CEREBRO.md` e os demais docs de contexto deste projeto — recebeu uma atualização (arquivos `*__template-update.md`/`.txt` subidos ao Projeto). Pedido do usuário: ler, comparar, estudar, adaptar e atualizar o projeto, e gerar uma versão atualizada das Instruções do Projeto.

Comparação feita linha a linha entre `CEREBRO.md` (versão em uso, 227 linhas) e `CEREBRO__template-update.md` (versão nova, 240 linhas), e entre as Instruções do Projeto em uso e `instrucoes-dev__template-update.txt`.

### Decisão
Mesclar as mudanças do kit preservando 100% das customizações específicas do Fileview (referência ao `INSTRUCTION_GUIDE.md`/`PROMPT_IA.md` próprios, ambiente Windows/CMD, a lista real de arquivos `meta/` deste projeto). Mudanças adotadas sem ressalva:

1. **Renomear `HISTORICO.md` → `HISTORY.md`.** O nome novo já é o que o template usa, e alinha com a convenção do próprio projeto ("nomes de arquivo em inglês") que `HISTORICO.md` já vinha violando desde o início. Conteúdo preservado integralmente, só o nome muda; todas as referências cruzadas (CEREBRO.md, Instruções do Projeto, tabela "Como manter os documentos") atualizadas.
2. **Nova seção "Recomendação de configuração (fim de sessão)"** no CEREBRO.md — o assistente passa a recomendar explicitamente modelo/esforço/pensamento (no chat) ou modelo/`/effort` (no Claude Code) para a próxima etapa, ao fim de cada sessão.
3. **Cláusula de auto-criação de arquivo refinada** na Tabela de Gatilhos — antes, qualquer arquivo referenciado e ausente era criado automaticamente; agora só os da "camada universal" (STATUS, IDEAS, DECISIONS) são criados por padrão, arquivos de nicho (CHANGELOG, ROADMAP) não são forçados se o projeto não os usa. Não muda nada na prática para o Fileview (usamos todos os arquivos da lista), mas o comportamento fica mais correto para o caso geral.
4. **Seção "Saída de código via ASU" reescrita**, incorporando: (a) distinção explícita entre editar arquivo existente (patch `.yaml` para baixar) vs. criar arquivo NOVO (entregar pronto para baixar, nunca embutido dentro de um bloco YAML — risco de corromper no escape de caracteres); (b) formalização dos 3 grupos de escopo do ASU — código/doc de heading estável → ASU serve; capítulo longo → ASU para trecho localizado, arquivo inteiro para reescrita profunda; **docs rolantes (STATUS/CHANGELOG/IDEAS/HISTORY) → SEMPRE arquivo inteiro**, nunca patch; (c) cuidado com âncoras não-ASCII (setas, aspas curvas, box-drawing) em `before`/`after` — preferir `.*` ou âncora ASCII vizinha. **Este ponto (c) já era uma prática existente no `INSTRUCTION_GUIDE.md` do projeto (§4.7), então não é novidade real para o Fileview — só ficou também espelhado no CEREBRO.md.** O ponto (b) formaliza por escrito uma prática que este projeto já seguia na prática (nunca usei ASU para STATUS/CHANGELOG/IDEAS/ROADMAP, sempre arquivo inteiro).

### Conflito identificado — NÃO resolvido sozinho, decisão pendente do usuário
O template novo sugere nomear os ASUs como `AAMMDD-asuNNNN.yaml` (ex.: `260701-asu0001.yaml` — data compacta de 6 dígitos + prefixo `asu` + sequência de 4 dígitos, sem descrição no nome).

Este projeto já tem uma convenção **estabelecida por pedido explícito do usuário** em 2026-06-27 ("utilize de identificadores e prename para nomear as instruções para organização e auditar, algo como a data e talvez uma numeração"): `AAAA-MM-DD_NNN_descricao.yaml` (ex.: `2026-07-01_001_json-table-ux.yaml`), já usada em 3 ASUs reais desta conversa.

**Decisão tomada nesta sessão:** manter a convenção do projeto como padrão, por dois motivos — (1) foi um pedido explícito e recente do próprio usuário, não uma escolha arbitrária minha; (2) inclui uma descrição no nome do arquivo, o que é estritamente mais útil para auditoria de relance (o padrão do kit exige abrir o arquivo ou consultar um índice externo para saber o que ele faz). Isso é registrado como um **desvio deliberado do kit** (válvula de desvio registrado, conforme a própria regra de higiene do CEREBRO.md).

**Pergunta em aberto para o usuário:** confirmar se quer manter a convenção do projeto (recomendado) ou migrar para o padrão do kit `AAMMDD-asuNNNN.yaml`. Enquanto não houver resposta, os próximos ASUs deste projeto continuam usando `AAAA-MM-DD_NNN_descricao.yaml`.

### Alternativas consideradas (para a adoção do kit como um todo)
- **Ignorar a atualização do kit** — descartada: aumentaria a divergência entre este projeto e o kit ao longo do tempo, perdendo melhorias genuínas (ex.: a recomendação de configuração é útil e não tinha custo de adoção).
- **Resetar `CEREBRO.md` para o template novo por completo** — descartada: destruiria customizações já testadas e funcionando deste projeto especificamente (nomenclatura de ASU, referências a `INSTRUCTION_GUIDE.md`/`PROMPT_IA.md`, notas de ambiente Windows/CMD).

### Consequências
`CEREBRO.md` cresce de 227 para ~245 linhas. Comportamento muda a partir de agora: recomendação de configuração ao fim de cada sessão; distinção mais clara entre ASU-patch e arquivo-novo-para-baixar; `HISTORICO.md` deixa de existir no Projeto (deletar depois de subir `HISTORY.md`, para não haver duas fontes). Nenhuma mudança de comportamento do PRODUTO (código do Fileview) decorre desta decisão — é puramente sobre como as sessões de trabalho são conduzidas e documentadas.

### Resolução da pergunta em aberto (2026-07-07)
Você decidiu migrar para o padrão sugerido pelo kit: `AAMMDD-asuNNNN.yaml` (data compacta de 6 dígitos + prefixo `asu` + sequência de 4 dígitos), abandonando a convenção própria do projeto `AAAA-MM-DD_NNN_descricao.yaml` usada nos 3 ASUs anteriores (`2026-06-28_001_json-form-view.yaml`, `2026-07-01_001_json-table-ux.yaml`, e um anterior de atualização do Node). A partir desta sessão, novos ASUs usam o nome novo — o primeiro é `260707-asu0001.yaml`.

**Trade-off que fica registrado, não escondido:** o padrão do kit não carrega descrição no nome do arquivo. Auditar de relance qual ASU faz o quê (sem abrir o YAML ou manter um índice à parte) fica mais difícil do que era com o nome descritivo antigo — era exatamente a vantagem que motivou a convenção anterior (ver acima). A contagem `NNNN` reinicia a partir de `0001` sob o novo padrão (não continua a sequência `001/001/001` por dia do padrão antigo, que tinha reinício diário e não global).

### Consequências (atualização)
`meta/CEREBRO.md` e `PROJECT_INSTRUCTIONS.md` precisam ser atualizados na próxima leva para refletir `AAMMDD-asuNNNN.yaml` como convenção vigente (a nota "Mudanças nesta revisão" e a seção "Saída de código via ASU" ainda citam o padrão antigo como escolha do projeto — ficou pendente de ajuste, ver STATUS.md). Nenhum ASU antigo precisa ser renomeado retroativamente.

---

## DEC-010 — ArrayTable/RowDetailModal: debounce de clique para distinguir "abrir modal" de "editar célula"
**Data:** 2026-07-07 · **Status:** substituída pela DEC-014 (2026-11-25) — o modal abre pelo número da linha; a nota do textarea continua valendo

### Contexto
Ao estender a edição inline para dentro do `ArrayTable` (células) e do `RowDetailModal` (registro completo), surgiu um conflito de interação: a tabela já usava **clique simples na linha** para abrir o modal (desde o DEC-008). Adicionar **duplo clique na célula** para editar esbarra nisso, porque o evento `click` do DOM dispara duas vezes num duplo clique (uma vez por cada clique), antes do `dblclick` ser reconhecido — ou seja, um duplo clique numa célula abriria o modal no primeiro clique e só editaria a célula depois, ou os dois comportamentos disparariam juntos.

### Decisão
`scheduleOpenModal` adia a abertura do modal em `ROW_CLICK_DELAY = 220`ms via `setTimeout`. Se um duplo clique numa célula chegar dentro dessa janela, `startCellEdit` cancela o timer pendente (`clearTimeout`) e a edição da célula assume — o modal nunca abre. Se não houver segundo clique, o timer dispara normalmente e o modal abre como antes. `startCellEdit` também chama `e.stopPropagation()` para a célula não borbulhar o evento até o `onClick` da linha.

### Alternativas consideradas
- **Trocar o gatilho do modal de "clique na linha" para um ícone/botão dedicado** (ex.: ⤢ ao final da linha) — resolve o conflito sem debounce, é o padrão mais "limpo" architeturalmente, mas é uma mudança de UX maior (usuários já acostumados com clique-na-linha desde o DEC-008 precisariam reaprender) para um ganho marginal; descartada por ora, fica registrada como alternativa se o debounce se mostrar ruim na prática.
- **Editar célula com clique simples, abrir modal só com duplo clique** (inverter os gatilhos) — mais direto tecnicamente (sem debounce), mas clique simples iniciar edição é mais arriscado para cliques acidentais/de navegação do que o padrão atual; descartada.
- **Sem debounce, aceitar o modal abrindo e fechando rápido antes da edição** — testado mentalmente, gera um "flash" visual do modal a cada duplo clique de edição; descartada por ser um defeito visível, não cosmético.

### Consequências
Clique simples numa linha agora tem ~220ms de atraso perceptível apenas em teste manual atento (não é perceptível no uso normal — é o mesmo padrão usado por listas de arquivo do Windows Explorer e pela lista de conversas do Gmail para a mesma ambiguidade clique/duplo-clique). Se no uso real o atraso incomodar, a alternativa descartada nº 1 (ícone dedicado) é o próximo candidato.

### Nota complementar — textarea vs input no RowDetailModal
Campos do tipo `string` no `RowDetailModal` editam via `<textarea>` (não `<input>` como o Field/JsonNode), porque o próprio motivo do modal existir (DEC-008) é acomodar texto longo (`text_content` e afins) — um input de uma linha só seria ruim para esse caso. Como consequência, `Enter` num campo string insere quebra de linha em vez de confirmar (comportamento nativo de `<textarea>`); só `Esc` cancela ou o `blur` confirma. Campos `number`/`boolean`/`null` seguem o padrão do resto do projeto (`Enter` confirma), já que não têm o mesmo problema de texto longo.

---
## DEC-011 — Migração do modo ASU para o modo Code (KCM v1.135.0)
**Data:** 2026-11-10 · **Status:** aceita

### Contexto
Desde 2026-06-27 toda mudança de código saía do chat como patch ASU (`.yaml`) que o dono aplicava à mão, e os docs iam inteiros para baixar; o Projeto do claude.ai era alimentado pelo FlatDrop. O template-update do KCM v1.135.0 chegou gerado com `Code sim · ASU nao`, o que não batia com o projeto — o chat parou antes de comparar. O dono confirmou: a mudança de forma de trabalho é de propósito. O chat passa a ler e gravar direto na pasta do projeto (app desktop com a pasta vinculada) e o Claude Code passa a executar no repositório.

### Decisão
Modo Code, ASU desligado. Divisão de quem escreve (padrão do kit, adotado sem desvio):
- **Chat** escreve inteiros: `meta/CEREBRO.md`, `meta/CONTEXT.md`, `meta/GLOSSARY.md`, `meta/LOG-TEMPLATE.md`, `INSTRUCOES-DO-PROJETO.md`, `.claude/settings.json`, análises e WOs; cria o log do dia quando ele não existe. Git pelo chat é só leitura.
- **Code** escreve código, `meta/STATUS.md`, `meta/DECISIONS.md`, `meta/CHANGELOG.md` (append) e a sua seção do log; roda o build; commita e empurra.
- `meta/IDEAS.md`, `meta/HISTORY.md`, `meta/ROADMAP.md` e todo doc grande e vivo mudam por WO.
- As Instruções do Projeto têm fonte no repo (`INSTRUCOES-DO-PROJETO.md`); o painel do claude.ai é cópia. FlatDrop vira canal de reserva.

### Alternativas consideradas
- **Manter o ASU** — descartada pelo dono: o chat com a pasta vinculada já grava no disco, e o patch `.yaml` aplicado à mão virou passo a mais.
- **Híbrido ASU + Code** — descartada: duas formas de mudar código no mesmo repo são dois escritores sem regra; o kit orça o ASU como modo próprio.
- **Regerar o pacote com `ASU sim`** — perdeu o sentido quando o dono decidiu migrar.

### Consequências
Commit `6925a88` instalou as superfícies do Code e tirou `meta/ASU/` do repo (os 4 arquivos foram para `../_para-excluir-asu/`). As armadilhas do ASU viraram histórico (HISTORY.md §5). O CEREBRO cresceu de ~36 KB para ~106 KB (base genérica do kit v1.135.0) — o que é deste projeto mora em «Técnicas específicas». Push na `main` continua sendo deploy em produção, agora feito pelo Code.

---

## DEC-012 — PDF no visualizador nativo do navegador (iframe), sem pdfjs-dist
**Data:** 2026-11-11 · **Status:** aceita

### Contexto
O `PdfViewer` desenhava cada página em `<canvas>` com `pdfjs-dist`. O zoom estava quebrado (o canvas era item de flex com `align-items: stretch` e `maxWidth: 100%`: a altura seguia o contêiner, então 240% e 300% tinham o mesmo tamanho na tela — prints do dono, 2026-11-11), não havia busca nem seleção de texto (sem camada de texto), e Ctrl+roda ampliava a página do Chrome em vez do PDF. Com a edição de PDF fora de cogitação (DEC-004), o dono observou que o visualizador do navegador já faz melhor o que o nosso fazia.

### Decisão
O PDF abre dentro da aba do FileView num `<iframe>` apontando para a Blob URL do arquivo; o navegador renderiza. `pdfjs-dist` sai das dependências e o `optimizeDeps` dele sai do `vite.config.js`. **Volta atrás combinada com o dono:** se o visual nativo não agradar, passa-se à opção C (abrir em aba nova do navegador) — registrada em IDEAS → Adiadas.

### Alternativas consideradas
- **A. Consertar o canvas** (duas linhas de estilo + Ctrl+roda com listener `{passive: false}`) — continuaria sem busca, seleção de texto e impressão, e com uma dependência grande para manter.
- **C. Abrir em aba nova do navegador** — o mais simples, mas o PDF sai das abas do FileView. Guardada como volta atrás.

### Consequências
Menos código (o `PdfViewer.jsx` cai de 152 para ~15 linhas) e menos uma dependência no bundle. A aparência passa a ser a do navegador, não a do FileView. Em navegador de celular o PDF pode não aparecer embutido (comportamento conhecido do Chrome Android — não testado aqui). A ideia de anotações sobre PDF (F3, `pdf-lib`) é descartada: sem canvas próprio não há onde desenhar. O DEC-004 (só leitura) continua valendo; a frase dele sobre «anotações overlay» como funcionalidade futura deixa de valer. A Blob URL do FIX-001 continua sendo a regra — agora porque o iframe precisa de uma URL.

---

## DEC-013 — Tabelas: grade compartilhada (CSV + JSON) sobre TanStack Table v8, em fases; arquivos regravados no formato original
**Data:** 2026-11-17 · **Status:** aceita

### Contexto
O dono pediu tabelas melhores (filtrar, ordenar, agrupar — com a Mapoteca como referência) e cards para registros repetidos no JSON; a revisão de UX do código achou perda de dado possível (fechar sem salvar, excluir linha sem desfazer) e arquivos inteiros reescritos a cada edição. Raciocínio completo em `meta/analises/261117-ANALISE-ux-tabelas-e-json.md`.

### Decisão
1. Uma **grade de dados compartilhada** pelo CSV e pelos arrays de objetos do JSON, em cinco fases: (1) segurança — wo0006; (2) base da grade com teclado e desfazer; (3) filtro por coluna com facetas e chips + ordenação em níveis; (4) agrupar com totais; (5) vista de cards.
2. **Lógica de tabela: TanStack Table v8** (MIT, headless, ~15 kB gzip), visual do FileView.
3. **Arquivo editado volta no formato em que chegou** — fim de linha, quebra final e, no JSON, o recuo.

### Alternativas consideradas
- **Melhorar cada tabela onde está** — cada recurso escrito duas vezes e divergindo (a Mapoteca registrou que motores de filtro paralelos mataram o projeto anterior).
- **AG Grid Community** — agrupar, agregação e menu de coluna são Enterprise (pago).
- **react-data-grid** — o mais pronto (teclado, edição), mas em beta há anos e as versões recentes pedem React 19 `[a confirmar]`; segunda opção se o teclado da fase 2 sair caro.
- **MUI X** — agrupar é pago; impõe o visual do Material.

### Consequências
A fase 2 é um refactor do `JsonViewer.jsx` e do `CsvViewer.jsx` sem recurso grande visível — entra junto com a seleção de célula por teclado para não ficar invisível. Cada fase fecha com roteiro do dono. O roteiro de 2026-11-12 (CSV Tab, edição do JSON) e o da 0.1.9 viram a rede de regressão da grade nova.

---

## DEC-014 — JSON: tabela no `DataGrid`, sem paginação, registro completo pelo número da linha
**Data:** 2026-11-25 · **Status:** aceita (fase 2c da DEC-013)

### Contexto
Na fase 2c o `ArrayTable` passa à grade do CSV. A grade tem célula selecionável: o clique simples SELECIONA. O `ArrayTable` antigo usava o clique simples para abrir o `RowDetailModal`, com 220 ms de atraso para o duplo clique cancelar (DEC-010), e paginava de 20 em 20 (DEC-008).

### Decisão
1. **Sem paginação:** a tabela rola por dentro (até 420 px) com o cabeçalho preso. O CSV mediu 50 mil linhas sem travar na mesma grade (roteiro do dono, 2026-11-25); arrays de JSON são bem menores.
2. **Registro completo pelo número da linha:** clique no nº (com o ícone ⤢) ou Shift+Enter na célula selecionada. O atraso de clique da DEC-010 sai.
3. **Validação de tipo dentro da grade:** `onCommit` pode devolver `{ ok: false, error }`; a grade mantém o campo aberto com borda vermelha (FIX-004). Delete num número ou boolean abre o campo vazio com o motivo, em vez de falhar calado.
4. Célula com objeto/array aninhado mostra o JSON numa linha e não edita (como antes).

### Alternativas consideradas
- **Manter clique na linha = modal:** brigaria com a seleção de célula e com o teclado; ou o clique abriria o modal toda vez que se quisesse só selecionar.
- **Ícone numa coluna própria ao fim:** mais um alvo pequeno e longe do olho; o nº da linha já é a «alça» da linha (padrão de planilha).
- **Manter a paginação dentro da grade:** dois mecanismos para o mesmo problema; a rolagem com cabeçalho preso já resolve.

### Consequências
O roteiro da 0.1.5 («clique na linha abre o registro») muda: agora é o nº da linha. O modal passa a reler o registro do array a cada render — depois de editar no modal, ele mostra o valor gravado. Ordenar pelo cabeçalho chega ao JSON de graça.

---

## DEC-015 — Fase 3 da grade: filtro no ▾ do cabeçalho, linha editada fica à vista, estado por arquivo aberto, entrega em 3a e 3b
**Data:** 2026-11-30 · **Status:** aceita (fase 3 da DEC-013; spec `meta/specs/261130-grade-de-dados-fase3.md`)

### Contexto
A fase 3 traz filtro por coluna com facetas e chips e ordenação em níveis, para o CSV e o JSON (o `DataGrid` é um só). A referência é a Mapoteca (`spec.ts`, `ColumnFilter.svelte`, `DataTable.svelte`). Quatro pontos mudavam o que o dono vê; ele escolheu as quatro recomendações em 2026-11-30 `[relatado pelo dono, nesta conversa]`.

### Decisão
1. **D1:** o filtro de cada coluna abre num painel pelo ▾ do cabeçalho; filtro ligado vira chip numa barra acima da grade.
2. **D2:** linha editada que deixa de passar no filtro **fica à vista** até o filtro ou a busca mudar, com aviso no nº da linha; a linha nova do «+ Linha» também — que por isso **deixa de limpar a busca e os filtros** (revê o «+ Linha com filtro» da 0.1.10).
3. **D3:** filtros, busca e ordem ficam guardados **por arquivo aberto**, em memória, até fechar o arquivo (não sobrevivem a recarregar a página).
4. **D4:** entrega em **3a** (valores + chips + níveis + D2 + D3) e **3b** (padrões + faixas), cada uma com roteiro.
Motor de filtro único (`src/components/grid/filter.js`) sobre o texto da célula (`toText`), para CSV e JSON filtrarem igual (M8 da análise 261117).

### Alternativas consideradas
- **Linha de filtros fixa sob o cabeçalho** — gasta altura sempre, mesmo sem filtro.
- **Linha editada some na hora** — a célula que se acabou de editar foge da mão; e o «+ Linha» teria de continuar limpando os filtros.
- **Perder filtro e ordem ao trocar de aba** (como hoje com a ordem) — com filtro de várias colunas, refazer custa caro.
- **Tudo numa WO** — roteiro grande demais para conferir de uma vez.

### Consequências
O estado da grade sai do componente (que continua remontando a cada aba, FIX-003) e vai para o `AppContext`, chaveado pela id do arquivo (e, no JSON, pela seção). O roteiro do «+ Linha» da 0.1.10 muda: o filtro não se limpa mais, a linha nova aparece por estar «à vista».

---

## DEC-016 — Merge do KCM v1.172.0 e adoção do método C
**Data:** 2026-12-01 · **Status:** aceita (emenda a DEC-011 na divisão de quem escreve o quê)

### Contexto
O pacote v1.172.0 do kit traz o **método C** para o canal pasta com o Code: o chat grava tudo o que entra no commit, e a WO só existe quando se paga. Até aqui o projeto usava a forma «edições» (DEC-011): o chat escrevia a WO com âncora e texto exato, e o Code posicionava e escrevia STATUS/DECISIONS/CHANGELOG. Medido nesta forma: a wo0014 (fase 3a) teve 1.468 linhas, porque o código já gravado e testado pelo chat ia copiado inteiro para dentro dela. O kit manda propor a troca e só fundir com o sim do dono.

### Decisão
1. **Método C adotado.** Sim do dono em 2026-12-01: «Método C: sim (registre em DECISIONS)» `[relatado pelo dono, nesta conversa]`. O chat grava código e documentos por troca exata; a WO de **conferência** só existe com um dos quatro motivos (build/teste que o chat não roda, git arriscado, lote grande, `.claude/`) e só confere e publica; fora disso, bloco de git para o dono colar. Neste projeto toda mudança de código passa por WO de conferência: o `npm run build` é do Code (o `node_modules` do repositório é do Windows).
2. **Merge do KCM v1.172.0** por fusão de três vias (vivo, pacote v1.160.1 arquivado como base, pacote v1.172.0). CEREBRO, Instruções, `CLAUDE.md` e `settings.json` fundidos; GUIA-DO-KIT, skills `apply-wo`/`wrap`/`sondar` e molde de WO substituídos pelos do pacote.

### Alternativas consideradas
- **Manter a forma «edições»** — o Code continuaria escrevendo STATUS e DECISIONS; descartada pelo custo medido (WO de código com o arquivo inteiro dentro, âncora como ponto de quebra).
- **Método C sem WO para código** — não cabe aqui: o chat não roda o build do repositório.

### Consequências
Mudança só de documento vira bloco de git que o dono cola no CMD. O STATUS ganha a linha do **alarme**: um erro que chegue a commit, ou duas WOs seguidas paradas por conteúdo, suspende o método (a seguinte vai na forma «edições» e o dono decide). O CONTEXT («Sobre o sistema de documentação») e o GLOSSARY descrevem o método C.

---

## DEC-017 — Fase 4 da grade: agrupar em até 3 níveis, com totais escolhidos por coluna
**Data:** 2026-12-22 · **Status:** aceita (fase 4 da DEC-013; spec `meta/specs/261202-grade-de-dados-fase4.md`)

### Contexto
O filtro da fase 3 acha linhas, mas não resume («quanto soma o valor por cidade?»). A referência é a Mapoteca (`grouping.ts`, `GroupSortBar.svelte`, `DataTable.svelte`). Cinco pontos mudavam o que o dono vê; ele escolheu as cinco recomendações em 2026-12-22: «Fase 4: D1 a, D2 a, D3 a, D4 a, D5 a» `[relatado pelo dono, no chat]`.

### Decisão
1. **D1:** linha fixa «Agrupar:» na barra da grade, com uma pílula por nível, mais «Agrupar por esta coluna» no ▾. No CSV a barra passa a ficar sempre visível.
2. **D2:** contagem sempre; em coluna numérica, um total escolhido no ▾ dela (nenhum · soma · média · mín · máx), começando em «nenhum», mostrado na linha de grupo e numa linha «Total geral» no pé.
3. **D3:** editar uma coluna de agrupamento leva a linha para o grupo novo; o grupo de destino abre e a seleção vai junto.
4. **D4:** modo «Só totais», que esconde as linhas de dados.
5. **D5:** agrupamento, recolhidos e totais guardados por arquivo aberto, em memória, até fechar — a mesma regra dos filtros (DEC-015, D3).

### Alternativas consideradas
- **Agrupar só pelo ▾, com chip** — não gasta altura, mas a tabela pula ao ligar o primeiro grupo e a ordem dos níveis fica escondida.
- **Soma automática em toda coluna numérica** — soma também o `id`. **Só a contagem** — não responde «quanto soma».
- **Linha editada fica no grupo antigo, com o ponto âmbar** — a contagem e o total mentiriam. **Bloquear a edição da coluna agrupada** — obriga a desagrupar para corrigir um valor.
- **Lembrar depois de recarregar, pelo nome do arquivo** — arquivos de mesmo nome dividiriam o agrupamento, e o filtro continuaria sumindo: duas regras para o mesmo estado.

### Consequências
A linha «à vista» da fase 3 (D2 da DEC-015) continua valendo para o filtro; com grupos ligados, quem decide o LUGAR da linha é o valor dela. O total usa o `parseNum` do motor (`10,5` conta como número). O teto de 500 valores diferentes para agrupar é estimativa: a WO mede e ajusta.

---

## DEC-018 — Prévia do Markdown: HTML limpo pelo DOMPurify e bloco de código com cores e «Copiar»
**Data:** 2026-12-22 · **Status:** aceita

### Contexto
O dono pediu o botão de copiar no bloco de código e as cores (nota `261222-1118.txt` e o chat de 2026-12-22). Ao mexer ali, o chat mediu que HTML cru num `.md` executava script (`<img onerror=...>` rodou no Chrome): o `marked` não limpa o HTML, e a Prévia usa `dangerouslySetInnerHTML`. O dono aprovou corrigir junto.

### Decisão
1. Todo Markdown vai para a tela por `renderMarkdown.js`: `marked` → cores → **DOMPurify por último**, sobre o HTML inteiro.
2. Além do padrão do DOMPurify (script, `on*`, `javascript:`, iframe), saem `<style>` e `<form>`. O atributo `style` fica: o dono pode usar cor em `<span>`.
3. Cores pelo `lowlight`, que já estava no projeto. Sem linguagem declarada, sem cores: adivinhar erra. Bloco acima de 100 mil caracteres também fica sem.

### Alternativas consideradas
- **Desligar o HTML no `marked`** — perderia `<details>`, `<kbd>`, imagem com largura, comuns em README.
- **Filtro próprio** — lista de bloqueio caseira é onde esse tipo de falha volta.
- **Highlight.js ou Shiki direto** — segunda biblioteca para o que o `lowlight` já faz.

### Consequências
Uma dependência nova (`dompurify`, cerca de 13 KB comprimidos). `<iframe>` (vídeo do YouTube, por exemplo) não aparece mais na Prévia, como no GitHub.

---

## DEC-019 — Editar Markdown: bloco intacto é copiado do arquivo; bloco editado conhece o que o arquivo tem
**Data:** 2026-12-23 · **Status:** aceita (complementa a DEC-002)

### Contexto
`[medido pelo chat em 2026-12-22, Chrome]` A primeira edição no modo Editar apagava links e imagens do arquivo inteiro e estragava as tarefas. Causa raiz: o editor descarta o que não conhece, e a cada tecla o arquivo é regravado a partir do documento dele. O dono pediu «o Editar sem perder link, imagem e tarefa».

### Decisão
1. **Preservar por bloco** (`preserveSource.js`): cada bloco de cima lembra o trecho do arquivo de onde veio; intacto, sai byte a byte igual, com os espaços entre blocos e o fim de linha do arquivo.
2. **Conhecer mais** (`markdownExtensions.js`): link (com dica), imagem, tarefa, alinhamento e `|` de tabela, código dentro de link ou negrito, HTML cru como texto.
3. `html: true` no `tiptap-markdown` só para ESCREVER sublinhado, destaque e cor; o HTML do arquivo passa por um filtro nosso, por lista do que é permitido na forma exata, e só é montado em documento inerte (`DOMParser`).
4. **Sem alinhamento de texto** (decisão do dono, 2026-12-25): gravar exigiria HTML no meio do Markdown; os botões saíram. **Com botão de link** (🔗, Ctrl+K).

### Alternativas consideradas
- **Só acrescentar as extensões de link, imagem e tarefa** (o que o backlog dizia) — o próximo formato desconhecido sumiria do mesmo jeito, e toda edição seguiria reformatando o arquivo inteiro.
- **Tiptap 3, com Markdown oficial** — troca de versão maior; não dispensa o item 1.
- **Avisar que o arquivo tem conteúdo que se perde** — protege, mas deixa o Editar inútil para a maioria dos `.md`.

### Consequências
O bloco EDITADO ainda é reescrito no estilo do editor: linhas quebradas à mão viram uma só, e título sublinhado com `===` vira `#`. Numa lista, o bloco é a lista inteira. Prova: 700 blocos de 23 arquivos reais editados um a um; em dois o HTML gerado muda (tag `<img>` escrita em várias linhas volta numa linha), sem perda.

**O que a conferência pegou:** a 1ª versão da wo0023 contava os nós de um trecho com `div.innerHTML`, e um `<input ... onerror>` escrito no `.md` rodava na 1ª edição. O Code provou e parou antes do commit; nunca foi publicado. O teste do chat só cobria `<img>` e `<script>`: agora há um que falha se qualquer HTML do arquivo passar por `innerHTML` da página.

---

## DEC-020 — Fase 5 da grade: toda lista de objetos vira tabela, e os registros ganham vista de cards
**Data:** 2026-12-25 · **Status:** aceita (fecha a DEC-013; spec `meta/specs/261225-grade-de-dados-fase5.md`)

### Contexto
A tabela compara colunas, mas é ruim para ler um registro. E, antes dos cards, havia um buraco `[medido pelo chat em 2026-12-25, Chrome]`: a lista na raiz do arquivo, o formato mais comum de um banco exportado, não virava tabela.

### Decisão (o dono escolheu a opção «a» nas cinco)
1. **D1 — onde procurar listas:** na raiz e dentro de um objeto da seção. Mais fundo que isso continua «[ n itens ]»; para isso existe a Árvore.
2. **D2 — troca e nome:** botão «Tabela | Cards» no começo da barra da grade, abrindo em Tabela. O layout de seções «Cards» passa a se chamar «Blocos», junto com a 5b.
3. **D3 — o card:** título e 6 campos automáticos, com o menu «Campos» para ajustar.
4. **D4 — imagem:** só quando o dono escolhe o campo de imagem. Carregar uma imagem avisa o site dela que o arquivo foi aberto, e hoje o FileView não chama ninguém ao abrir um JSON.
5. **D5 — clique no card:** abre o registro completo, e a edição é lá.

Em duas entregas: **5a** (as listas, 0.1.22) e **5b** (os cards).

### Alternativas consideradas
- **Listas em qualquer profundidade** — vira tabela dentro de tabela.
- **Chamar a vista de «Fichas» e manter o layout «Cards»** — o pedido do dono foi «cards» para os registros.
- **Todos os campos no card, ou imagem automática** — com 20 campos um card enche a tela; a imagem automática chama sites de fora sem perguntar.

### Consequências
Com a lista na raiz não há seções, então a barra «Layout:» some e a tabela usa a tela toda. O caminho da tabela é `[]`, e a célula grava em `[índice, coluna]`. A 5b espera o roteiro da 0.1.18, porque é construída sobre os grupos.

---

## FIX-001 — PDF: ArrayBuffer detachado ao remontar o viewer
**Data:** 2026-06-05 · **Status:** resolvida

- **Sintoma:** `⚠ Erro ao abrir PDF: Failed to execute 'postMessage' on 'Worker': ArrayBuffer at index 0 is already detached.`
- **Causa raiz:** PDF.js v4 usa `postMessage` com `transfer` do ArrayBuffer para o worker thread — detacha o buffer do main thread permanentemente. Na remontagem, `activeFile.content` está morto.
- **Solução:** `AppContext.openFile` converte PDF em Blob URL (`URL.createObjectURL(blob)`). `PdfViewer` passa a URL string para `lib.getDocument(url)`. `closeFile` revoga com `URL.revokeObjectURL`.
- **Lição:** Nunca armazenar `ArrayBuffer` em estado React quando será transferido para Worker. Blob URLs são imunes. → Armadilha #1 CONTEXT.md.
- **Arquivos:** `src/context/AppContext.jsx`, `src/viewers/PdfViewer.jsx`

---

## FIX-002 — CSV: edição-enquanto-filtrado descartava linhas fora do filtro
**Data:** 2026-06-05 · **Status:** resolvida

- **Sintoma:** Filtrar + editar + salvar descartava as linhas fora do filtro.
- **Causa raiz:** `commitEdit` reconstruía o CSV a partir do array `filtered` (derivado), não do `data` original.
- **Solução:** Injetar `__dataIdx` em cada linha do `filtered`. `editCell` guarda `{ dataIdx, col }`. `commitEdit` opera sobre `data.map((r, i) => i === dataIdx ? ... : r)`.
- **Bônus:** botão ✕ cancelar edição com `onMouseDown + preventDefault` (dispara antes do `onBlur`). → Armadilha #5 CONTEXT.md.
- **Arquivo:** `src/viewers/CsvViewer.jsx`

---

## FIX-003 — Abas: arquivos do mesmo tipo dividiam a rolagem e o estado de UI
**Data:** 2026-11-11 · **Status:** resolvida

- **Sintoma:** `[relatado pelo dono, 2026-11-10]` com dois arquivos abertos, rolar um deles fazia o outro abrir já rolado (no fim). Pela leitura do código, o mesmo vale para todo estado local do viewer: filtro/ordenação do CSV, zoom do PDF, nós colapsados do JSON.
- **Causa raiz:** `ViewerRouter` renderiza `<Component />` sem `key`. Para dois arquivos do mesmo tipo e modo, `Component` é o mesmo, na mesma posição da árvore — o React reaproveita a instância e o nó DOM. O `div` com `overflow: auto` é o mesmo elemento, então o `scrollTop` fica; os `useState` também. Arquivos de tipos diferentes não sofriam (componente diferente = remonta).
- **Solução:** `<Component key={activeFile.id} />` — trocar de aba remonta o viewer.
- **Alternativas consideradas:** manter todos os viewers montados e esconder os inativos (preserva tudo, mas multiplica instâncias de Tiptap/PDF.js em memória); guardar e restaurar a rolagem por aba (melhor UX, mas o elemento que rola é diferente em cada viewer e o conteúdo chega assíncrono — fica como ideia no IDEAS).
- **Lição:** componente que é TROCADO conforme o item ativo (aba, linha, arquivo) precisa de `key` com a identidade do item; sem ela, estado e DOM vazam entre itens em silêncio.
- **Arquivo:** `src/components/ViewerRouter.jsx`

---

## FIX-004 — JSON: edição gravava `null`/`0` em silêncio e chave com ponto não era editável
**Data:** 2026-11-17 · **Status:** resolvida

- **Sintoma:** `[relatado pelo dono, roteiro de 2026-11-12, prints de 2026-11-17]` «abc» num número virou `null` e, depois disso, digitar número continuava `null`; campo numérico apagado virou `0`; `null` não aceitava outro valor; editar `"config.tema"` não mudava nada.
- **Causa raiz:** (1) `parseEditedValue` convertia sem validar — `Number("abc")` é `NaN`, que o `JSON.stringify` grava como `null`; `Number("")` é `0`; e com o valor já `null`, o tipo de destino passava a ser `null` para sempre. (2) O caminho do campo era texto pontuado (`"config.tema"`) e o `handleUpdate` fazia `split('.')`: a chave com ponto virava dois níveis que não existem, o erro caía no `catch {}` vazio e a edição sumia. A Árvore e o `Field` tinham cópias próprias da mesma conversão.
- **Solução:** `parseEditedValue` devolve `{ ok, value }` ou `{ ok: false, error }` e é a ÚNICA conversão (Árvore, `Field`, células do `ArrayTable`, `RowDetailModal`); com erro, nada grava e o campo fica aberto com borda vermelha e o motivo no `title`. `null` infere o tipo do que se digita (`inferValue`). O caminho virou LISTA de chaves em todos os pontos, e o `handleUpdate` não divide mais texto.
- **Lição:** conversão de tipo que não pode falhar esconde a falha no dado. E caminho de dado em texto com separador quebra no primeiro nome que contém o separador — caminho é lista.
- **Arquivo:** `src/viewers/JsonViewer.jsx`

---

## FIX-005 — CSV: abrir uma célula rearranjava a tabela na horizontal
**Data:** 2026-11-17 · **Status:** resolvida

- **Sintoma:** `[relatado pelo dono, 2026-11-17]` ao abrir uma célula para editar, a coluna mudava de largura e empurrava as outras; o dono não conseguiu printar porque o atalho de captura tira o foco e o `onBlur` fecha a edição.
- **Causa raiz:** a tabela usa `table-layout` automático (a largura da coluna depende do conteúdo) e a edição TROCAVA o texto da célula por um `<input>` com largura própria mais o botão ✕, dentro do fluxo da célula.
- **Solução:** o texto fica no lugar, invisível, segurando a largura; o `<input>` vai por cima da célula (`position: absolute; inset: 0`) e o ✕ fica fora, à direita, também por cima.
- **Lição:** edição em célula não pode mudar a geometria da tabela — o editor se sobrepõe, não substitui. (A grade compartilhada da análise 261117 resolveria de vez com largura de coluna definida.)
- **Arquivo:** `src/viewers/CsvViewer.jsx`

---

## FIX-006 — CSV com `;` virava `,` e o BOM UTF-8 se perdia
**Data:** 2026-12-01 · **Status:** resolvida

- **Sintoma:** `[medido pelo chat em 2026-12-01]` um CSV do Excel em pt-BR (`id;nome;valor`, com BOM) era regravado na primeira edição como `id,nome,valor`, com `"10,5"` entre aspas, e o Salvar baixava o arquivo sem o BOM.
- **Causa raiz:** duas, independentes. (1) O `serialize` do `CsvViewer` chamava `Papa.unparse` sem `delimiter`, e o padrão dele é `,` — o separador que o `Papa.parse` tinha detectado se perdia. (2) O `openFile` lia o texto com `file.text()`, que pela regra do navegador descarta o BOM; o conteúdo nunca o tinha, e o `saveFile` não tinha como devolvê-lo. O registro anterior no STATUS culpava o `Papa.parse` pelo BOM — errado, e valia para todo formato de texto, não só o CSV.
- **Solução:** o `CsvViewer` guarda `meta.delimiter` e o passa ao `unparse`. O `openFile` lê os bytes, marca `bom` quando começam com `EF BB BF` e decodifica com `TextDecoder`; o BOM fica FORA do `content` (os viewers e o `JSON.parse` não o veem) e o `saveFile` o põe de volta. O bug quebrava a regra da DEC-013 (arquivo volta no formato original); agora ela vale também para o separador e o BOM.
- **Lição:** «formato original» tem mais dimensões do que as que se mediu primeiro (fim de linha, recuo, quebra final): separador e BOM também. E o navegador apaga o BOM sem avisar — ausência dele no `content` não prova que o arquivo não o tinha.
- **Arquivos:** `src/context/AppContext.jsx`, `src/viewers/CsvViewer.jsx`

---

## FIX-007 — Abrir arquivo: reabrir um já aberto deixava a tela vazia, e a frente ficava com o último a carregar
**Data:** 2026-12-22 · **Status:** resolvida

- **Sintoma:** `[medido pelo chat em 2026-12-22, Chrome]` soltar ou escolher um arquivo que já estava aberto voltava para «Arraste arquivos» (5 de 5). Com vários de uma vez, ficava na frente o que terminasse de carregar por último.
- **Causa raiz:** o `openFile` cuidava de um arquivo por vez e no fim fazia `setActiveId` com um id novo, mesmo quando o arquivo não entrava na lista por já existir. Cada arquivo do lote disputava a frente. Junto: a `DropZone` e o rodapé da Sidebar tratavam o soltar e o deixavam subir até o App, que abria tudo de novo; e o campo de arquivo guardava a escolha anterior, então escolher o mesmo arquivo não disparava nada.
- **Solução:** `openFiles(lista)` lê tudo, resolve quem é novo e quem já existe, e mexe no estado uma vez só, com o primeiro da lista na frente. `stopPropagation` nos dois alvos internos; o campo é limpo depois de usado.
- **Lição:** id que vai para «ativo» tem de sair da lista, nunca de um objeto que talvez não entre nela. Várias operações assíncronas que escrevem no mesmo estado pedem um só escritor.
- **Arquivos:** `src/context/AppContext.jsx`, `src/App.jsx`, `src/components/Sidebar.jsx`, `src/components/DropZone.jsx`

## FIX-008 — JSON em Tabs e Painel: o filtro de uma tabela passava para a da outra seção
**Data:** 2026-12-25 · **Status:** resolvida

- **Sintoma:** `[medido pelo chat em 2026-12-25, jsdom]` com duas listas no arquivo, filtrar a de uma seção e trocar para a outra mostrava a segunda já filtrada (3 de 6 linhas), e esse filtro era gravado por cima do estado dela.
- **Causa raiz:** `TabLayout` e `PanelLayout` desenhavam `<SectionContent>` sem `key`. O React reaproveitava a mesma grade para a outra seção, e a grade só lê o estado guardado ao montar. Existia desde a 0.1.14, quando o estado passou a ser guardado.
- **Solução:** `key={active.key}`: trocar de seção monta outra grade.
- **Lição:** é a mesma do FIX-003 (viewer por aba de arquivo). Componente que lê o estado só ao montar precisa de `key` em todo lugar onde o dado dele troca sem ele sair da tela.
- **Arquivos:** `src/viewers/JsonViewer.jsx`
