# IDEAS.md — Brainstorm e Visão

> Segundo cérebro do projeto. Captura tudo, mesmo solto ou no meio de outro assunto.
> **Nunca perde:** ideia implementada → Concluídas; descartada → Descartadas com motivo.

---

## 💡 Ideias Ativas — Usuário

### 2026-06 — CSV: mais prático, eficiente e intuitivo
A tabela atual funciona mas não é fluida como planilha real. Melhorias desejadas: ~~Tab para mover entre células~~ (implementado em 2026-07-07, ver Concluídas), seleção de múltiplas células, copiar/colar bloco de células, resize de colunas arrastando o header, freeze de linha de cabeçalho (já tem) e possível freeze da primeira coluna. Itens ainda em aberto: seleção múltipla, copiar/colar bloco, resize de coluna, freeze da primeira coluna.

### 2026-11-10 — Abas: atalhos de teclado para fechar e alternar
`[relatado pelo dono]` Fechar a aba ativa e alternar entre abas pelo teclado, no espírito de Ctrl+W e Ctrl+PgDn/PgUp. **Confirmado em 2026-11-11 (pesquisa do chat):** no Windows o Chrome reserva Ctrl+N, Ctrl+W, Ctrl+T, Ctrl+Tab, Ctrl+Shift+Tab e Ctrl+PgUp/PgDn — a página nem recebe esses atalhos (proposital: impede um site de prender o usuário numa aba). Saídas: atalhos próprios (ex.: Alt+W, Alt+←/→) e o clique do meio (feito na 0.1.15). Atalhos como Ctrl+P e Ctrl+S chegam à página primeiro e podem ser usados.

---

### 2026-12-22 — Markdown: praticidades dos outros visualizadores
Pedido do dono (nota `261222-1118.txt`): além do botão de copiar no bloco de código (no backlog), «pesquisar e identificar outras praticidades e funcionalidades visíveis em visualizadores de .md». Pesquisado em 2026-12-22 (extensões Markdown Viewer, Arto, GitHub). Ordem `[proposta pelo assistente]`, do mais barato e útil ao mais caro:
1. ~~Nome da linguagem e cores no bloco de código~~ — feito na 0.1.19, com o botão de copiar.
2. **Sumário lateral** com a seção atual destacada, e **âncoras nos títulos** — hoje um link interno `#secao` não leva a lugar nenhum, porque o `marked` não põe id nos títulos.
3. **Avisos do GitHub** (`> [!NOTE]`, `[!WARNING]`) e **copiar tabela**.
4. **Lembrar a rolagem** (já é ideia própria, abaixo) e **imagem ampliada no clique**.
5. **Mermaid** e **fórmulas (KaTeX)** — bibliotecas pesadas; só carregando sob demanda, se o dono usar.

## 🤖 Ideias Ativas — Assistente

### 2026-12-25 — Cards também no CSV
`[proposto pelo assistente]` A grade é a mesma do JSON, então a vista de cards da fase 5 serviria ao CSV. Falta nele a janela de registro completo (que abre no clique do card); seria útil também para CSV com muitas colunas. Só depois da 5b conferida.

### 2026-12-23 — Editar: inserir e trocar imagem
`[proposto pelo assistente]` Desde a 0.1.21 o Editar mostra e preserva imagens, e tem botão de link; imagem nova ainda é pela Fonte.

### 2026-11-17 — Tabelas: grade compartilhada (CSV + arrays do JSON), filtro por coluna, agrupar e vista de cards
Pedido do dono, com a Mapoteca como referência. Raciocínio, achados de UX e fases em `meta/analises/261117-ANALISE-ux-tabelas-e-json.md` (decidida na DEC-013) — esta entrada só aponta para lá.

### 2026-12-22 — Itens da análise 261117 que nunca viraram trabalho
Ficaram na análise, sem dono; listados aqui para não sumirem (conferidos em aberto em 2026-12-01 e 2026-12-22):
- **G2 —** «Salvar ↓» baixa uma cópia em vez de gravar no arquivo aberto (ver a ideia «Salvar no próprio arquivo», abaixo).
- **G3 —** abrir outro arquivo de MESMO nome, vindo de outra pasta, só foca o que já está aberto.
- **J7 —** `catch {}` mudo no `handleUpdate` do JSON (no backlog do STATUS).
- **J8 —** não dá para criar nem apagar chaves e itens do JSON.
- **M1 —** botão direito no cabeçalho com ordenar / filtrar / limpar / agrupar.
- **M7 —** registro completo num painel lateral por cima, em vez de modal.

### 2026-12-22 — Salvar no próprio arquivo (File System Access) e Ctrl+S
`[proposto pelo assistente em 2026-12-01]` Chrome e Edge deixam a página gravar no arquivo que o usuário abriu (`showOpenFilePicker` e um handle). «Salvar» e Ctrl+S gravariam no lugar, e daria para reabrir recentes: resolve o G2 e boa parte da F4 sem Electron. Contra: o Firefox não tem e continuaria baixando cópia; e muda como o arquivo é aberto — pede análise curta antes. O Ctrl+S sozinho (chamando o Salvar de hoje) é pequeno e independe disso; ele chega à página, ao contrário do Ctrl+W.

### 2026-12-22 — Testes automáticos dentro do repositório
`[proposto pelo assistente em 2026-12-01]` Hoje o push vai direto à produção com o build como única rede, e os testes do chat moram fora do Git. Proposta: Vitest + jsdom a partir de `../testes-jsdom-chat/`, rodando no GitHub Actions antes de publicar. Precisa de DEC: muda «não há suíte de testes» no CLAUDE.md, no CONTEXT e nas Instruções.

### 2026-12-22 — CSV antigo em Windows-1252
`[proposto pelo assistente em 2026-12-01, suspeita não medida]` Todo texto é lido como UTF-8; um CSV antigo do Excel em Windows-1252 mostraria acentos quebrados. Confirmar com um arquivo real do dono; se confirmar, detectar na abertura e devolver na mesma codificação ao salvar (mesma regra do FIX-006).

### 2026-12-22 — Abas: menu do botão direito e arrastar
`[proposto pelo assistente em 2026-12-01]` «Fechar outras», «Fechar à direita» e arrastar para reordenar. Combina com o clique do meio (0.1.15).

### 2026-12-22 — Grade: Ctrl+C na célula selecionada
`[proposto pelo assistente em 2026-12-01]` Copiar o valor da célula. Primeiro degrau barato de «planilha» (a ideia do dono, de 2026-06, de copiar e colar bloco), sem depender de seleção múltipla.

### 2026-12-22 — Número com ponto de milhar e sem vírgula (`1.234`) em coluna pt-BR
`[proposto pelo assistente]` O `parseNum` lê `1.234` como 1,234 (o formato JS vence). Na ordem e na faixa isso passa despercebido; na SOMA da fase 4 o total sai errado sem aviso, se um CSV misturar `1.234` com `10,5`. Conserto possível: decidir o formato pela coluna inteira (há vírgula decimal nela → ponto é milhar), no mesmo motor, valendo para ordem, faixa e total. Sem caso real visto.

### 2026-12-22 — Desempenho da grade com 50 mil linhas
`[proposto pelo assistente]` Todas as linhas vão para o DOM: no Chrome do ambiente do chat, só selecionar uma célula com 50 mil linhas levou cerca de 1,5 s, já na 0.1.17 `[medido pelo chat em 2026-12-22; máquina fraca, sem comparação com o PC do dono]`. Se incomodar no uso real, virtualizar as linhas.

### 2026-11-11 — Ctrl+roda como zoom do conteúdo (MD, JSON, CSV, texto)
O Chrome entrega Ctrl+roda à página primeiro: um listener de `wheel` com `{passive: false}` que chama `preventDefault()` quando `ctrlKey` é verdadeiro troca o zoom da página pelo zoom do FileView (é o que Google Maps e Canva fazem; a pinça do touchpad chega como o mesmo evento). Aplicaria um tamanho de fonte por aba nos viewers de texto. O PDF já tem isso de graça desde a 0.1.8 (DEC-012).

### 2026-11-11 — Abas: lembrar a posição de rolagem de cada aba
Depois do FIX-003 cada aba volta ao topo ao ser reaberta. O comportamento de navegador é lembrar onde se estava. Caminho provável: um `Map` por `id:modo` com o `scrollTop`, gravado por `onScrollCapture` num contêiner em volta do viewer e restaurado depois de montar — o elemento que rola muda de viewer para viewer e o conteúdo do PDF/Markdown chega depois da montagem, então precisa de um pequeno «esperar o conteúdo». Avaliar junto: preservar também filtro/ordenação do CSV e zoom do PDF.

### 2026-07-01 — ArrayTable: seletor de colunas visíveis
Para tabelas com muitas colunas (10+), permitir esconder/mostrar colunas via um menu "Colunas" — padrão usado por Airtable e Notion database view. Reduz a necessidade de scroll horizontal quando nem todas as colunas importam para a inspeção atual. Ficou de fora do DEC-008 por ser escopo maior; registrar aqui para retomar se o caso de uso aparecer de novo.

### 2026-07-07 — PrimitiveList (arrays de primitivos): edição inline
Arrays simples (chips) no FormView continuam read-only — a edição inline nesta sessão cobriu Field, ArrayTable e RowDetailModal, mas não os chips de `PrimitiveList`. Escopo pequeno (cada chip é um valor primitivo isolado, sem a complexidade de índice-original de linha de tabela), mas ficou de fora para não estender ainda mais a sessão 2. Path seria `${section.key}.${índice}` diretamente.

### 2026-11-07 — CSV: Tab na última célula da última linha cria uma linha nova
Hoje, nas bordas da tabela, Tab/Shift+Tab só fecha a edição (decisão de escopo mínimo da sessão 3 de 2026-07-07). Excel/Sheets criam/avançam para a próxima linha. Se vier: `addRow` + abrir a 1ª célula da linha nova. Cuidado com filtro ativo — a linha nova (vazia) pode não passar no filtro e "sumir" da vista; mesma classe de risco do FIX-002.

### 2026-11-07 — README: atualizar e ilustrar
O README não cita o modo Formulário, a edição inline nem o Tab do CSV. Capturas que valem: (1) Formulário nos 3 layouts com um `ArrayTable`; (2) `RowDetailModal` com um campo em edição (textarea); (3) CSV com uma célula em edição + rodapé de dicas; (4) Árvore JSON com um nó em edição. Imagens não geradas — são capturas do usuário.

### 2026-06-05 — JSON: botão "copiar caminho" por nó
Em cada nó da árvore, um botão que copia o caminho completo (ex: `users[0].address.city`) para o clipboard. Útil ao trabalhar com APIs ou escrever queries JSONPath.

### 2026-06-05 — Busca Ctrl+F dentro do documento
Para SourceEditor e MarkdownViewer: campo de busca flutuante que destaca ocorrências e permite navegar (↑↓). Para JSON, busca por chave ou valor na árvore ou nos campos do formulário.

### 2026-06-05 — Suporte a .xlsx via SheetJS
SheetJS é a biblioteca padrão para Excel no browser. XlsxViewer similar ao CsvViewer com suporte a múltiplas abas.

### 2026-06-05 — Tema escuro/claro alternável
Sidebar já é dark; conteúdo é light. Toggle para tema completamente dark persistindo em localStorage. CSS vars já centralizadas — é só toggle de classe no `<html>`.

### 2026-06-05 — Versão desktop com Electron ou Tauri
Abrir arquivos diretamente do sistema sem drag-and-drop, associar extensões no SO, salvar direto no disco.

### 2026-06-05 — Tooltips customizados na toolbar do MD editor
O `title` HTML já existe em todos os botões. Tooltips visuais com delay melhorariam a UX para novos usuários.

---

## 🛌 Adiadas
> Decisão consciente de não fazer agora. Cada item com **o gatilho que a traz de volta**: ideia adiada sem gatilho é ideia perdida.
- **PDF: abrir numa aba nova do navegador em vez de embutido** (opção C da conversa de 2026-11-11) — adiada porque o dono escolheu a B (iframe, DEC-012) — **volta quando** o dono disser que não gostou do visual nativo dentro do FileView.

---

## ✅ Concluídas

- **Markdown: link externo abrir em outra aba** (ideia do assistente de 2026-12-22, pedida pelo dono no mesmo dia) — 0.1.20: links da Prévia com `target="_blank"` e `rel="noopener"`; `#secao` fica na mesma aba.
- **Análise de viabilidade técnica e de mercado** — pesquisada em 2026-05. Ver HISTORY.md.
- **MVP v0.1.0** — todos os viewers + editor MD WYSIWYG, 2026-06-05. Ver CHANGELOG.
- **FIX-001 (PDF Blob URL)** — ArrayBuffer detachado resolvido em 0.1.1.
- **FIX-002 (CSV edição com filtro)** — `__dataIdx` + edita no `data` original, 0.1.1.
- **Botão cancelar edição CSV** — botão ✕ com `onMouseDown + preventDefault`, 0.1.1.
- **Botão "✕ limpar" no filtro CSV** — 0.1.1.
- **GitHub Pages fix** — `base: './'` em vite.config.js + GitHub Actions deploy, 0.1.1/0.1.2.
- **JSON modo formulário/cards** — FormView com Cards, Tabs e Painel; arrays → tabela automática, 0.1.2.
- **JSON Formulário: UX de tabelas grandes** — truncamento com ellipsis, paginação, modal de registro completo, cards de tabela em largura total. Ver DEC-008. 0.1.3.
- **Adoção da atualização do KCM (2026-07-03)** — CEREBRO.md e Instruções do Projeto mesclados com o template novo. Ver DEC-009.
- **JSON formulário: edição inline dos campos** — `Field` (Cards/Tabs/Painel) editável via duplo clique, reaproveitando `handleUpdate` da Árvore. 2026-07-07. Ver STATUS/CHANGELOG 0.1.4.
- **Nomenclatura de ASU migrada para o padrão do kit** (`AAMMDD-asuNNNN.yaml`) — pendência do DEC-009 resolvida em 2026-07-07.
- **JSON formulário: edição inline no RowDetailModal e nas células do ArrayTable** — 2026-07-07 (sessão 2). Ver DEC-010, STATUS/CHANGELOG 0.1.5.
- **CSV: navegação por Tab entre células** — Tab confirma e move para a próxima coluna/linha (Shift+Tab volta), seguindo a ordem visível (`filtered`). 2026-07-07 (sessão 3). Ver STATUS/CHANGELOG 0.1.6.
- **Migração ASU → modo Code** — 2026-11-10, junto do merge do KCM v1.135.0. Ver DEC-011.
- **JSON Formulário: validar o tipo ao editar** (ideia de 2026-11-07) — 0.1.9, FIX-004: texto que não serve ao tipo não grava; `null` infere o tipo.
- **Abas: fechar com o botão do meio do mouse** (ideia de 2026-11-10, `[relatado pelo dono]`) — 0.1.15: clique do meio na aba e no item da Sidebar fecha o arquivo, com a mesma confirmação do ✕ para arquivo não salvo.

---

## 🚫 Descartadas

- **Editar conteúdo de PDF** — impossível no browser sem engine proprietária paga. Ver DEC-004.
- **react-json-view** — sem manutenção desde 2021, incompatível com React 18. Ver DEC-003.
- **TypeScript imediato** — aumentaria fricção no estágio atual; revisitar na F3.
- **Virtualização de linhas (react-window) no ArrayTable** — complexidade desnecessária para o volume atual de dados (centenas de linhas); paginação simples resolve. Ver DEC-008. Revisitar se algum JSON real chegar a dezenas de milhares de itens. *(2026-11-25: a paginação saiu na DEC-014; a mesma grade rolou 50 mil linhas do CSV sem travar — virtualizar segue desnecessário.)*
- **PDF: anotações overlay via `pdf-lib`** (ideia de 2026-06-05) — descartada em 2026-11-11: com o PDF no visualizador nativo (DEC-012) não há canvas próprio onde desenhar. Volta só se o PDF voltar a ser desenhado pelo FileView.

---

## 📣 Feedback para o Kit

> Observações sobre o Kit de Contexto Universal (KCM) em si — material para evoluir o kit, não o Fileview.

- **2026-07-03 — Auto-criação de arquivo de nicho:** a versão antiga do CEREBRO.md ("se um arquivo referenciado ainda não existir, o assistente o CRIA") era mais simples de aplicar do que a nova distinção "camada universal vs. nicho" — mas a nova é mais correta para projetos que não usam CHANGELOG/ROADMAP. Sem atrito para o Fileview (usamos todos os arquivos), só um registro de que a mudança faz sentido.
- **2026-07-03 — Seção "Recomendação de configuração" é um bom acréscimo** — faltava uma diretriz explícita para isso; antes ficava a critério de cada conversa perguntar ou não. Ponto forte do template novo.
- **2026-07-03 — Nomenclatura ASU sugerida pelo kit (`AAMMDD-asuNNNN.yaml`) é mais compacta, mas perde a descrição no nome do arquivo** — para um projeto com múltiplos ASUs ao longo de semanas, ter a descrição no nome (`..._json-table-ux.yaml`) é bem mais útil para auditar de relance do que abrir cada arquivo ou manter um índice à parte. Sugestão para o kit: considerar o formato com descrição como alternativa válida, não só o compacto — ou ao menos mencionar explicitamente que é customizável por projeto (o texto atual soa como um padrão fixo).
- **2026-07-07 — Migração efetiva para o padrão do kit, com o trade-off aceito conscientemente** — depois de usar a convenção própria em 3 ASUs, o usuário decidiu migrar para `AAMMDD-asuNNNN.yaml` mesmo assim. O ponto acima (perda de auditabilidade por nome) segue válido como observação para o kit, mas na prática deste projeto o usuário priorizou aderência ao padrão do kit sobre a vantagem de auditoria — registrado para reforçar que a crítica de 2026-07-03 é uma preferência, não um bloqueio real à adoção do padrão compacto.
- **2026-11-07 — Transferência de conversa (HANDOFF-BRIEF) chegou como pedido ad hoc.** Não confirmei se o `CEREBRO.md` tem gatilho/formato para isso (a busca no Projeto veio sem trechos). Se não tiver, vale propor ao kit: gatilho "conversa pesada → HANDOFF-BRIEF" + template de seções (onde estamos · feito e por quê · pendências com 1º passo · próxima frente e indecisões · armadilhas · ritual + config). Também registrar o modo "handoff incremental": o usuário pediu patches ASU até para docs rolantes (STATUS/IDEAS), contrariando o padrão "rolante = arquivo inteiro" — a regra atual não prevê essa exceção.
- **2026-11-10 — O carimbo de modos decide «sobra» só pelo arquivo, e aqui teria apagado o fluxo vivo.** O pacote v1.135.0 veio com `ASU nao`; a regra do manifesto («marcador presente + modo `nao` = sobra, remova») mandava apagar a seção ASU do CEREBRO de um projeto que ainda vivia de ASU (`meta/ASU/`, DEC-009, quatro `asuNNNN.yaml`). O dono estava migrando de propósito, mas não tinha avisado. Sugestão: antes de declarar sobra, conferir se o projeto USA o modo (artefatos dele no repo); se usa, é pergunta para o dono, não remoção.
- **2026-11-10 — A pergunta de 2026-11-07 sobre o HANDOFF-BRIEF está respondida pelo kit:** o v1.135.0 já nomeia `AAMMDD-HANDOFF-BRIEF.md` no bloco de fecho e diz que ele nunca é versionado.
- **2026-11-10 — Desvio registrado: pasta de arquivo `zz_notas-arquivadas/`** (o kit diz `notas-arquivadas/`). Nome do dono, mantido; está em «Técnicas específicas» do CEREBRO e nas Instruções.
- **2026-11-10 — Custo do CEREBRO v1.135.0:** ~106 KB contra ~36 KB do anterior. É lido sob demanda (as Instruções são o que roda todo turno), mas o tamanho torna a comparação bloco a bloco cara; um índice de seções no topo ajudaria.
- **2026-11-21 — O índice de seções no topo do CEREBRO (v1.160.1) resolve o ponto acima:** comparar seção a seção ficou barato; a fusão saiu mecânica (base do pacote + transplante) e o inventário mediu-se por script (linhas do pacote ausentes no resultado: 1, o marcador «(vazio)»).
- **2026-11-21 — O CEREBRO e as Instruções da v1.160.1 vieram SEM a linha do sistema operacional** (Windows/CMD) que o pacote da v1.135.0 trazia — parece que a escolha do SO não entrou na geração. Transplantada do vivo; vale conferir no gerador.
- **2026-11-21 — A regra «o que sai para caber no teto sai do transplante, nunca do pacote» pegou um corte do próprio chat:** no merge da v1.135.0 a linha «Entregáveis de repo» do pacote tinha saído das Instruções para caber as linhas próprias. Voltou nesta fusão.

- **2026-11-25 — O `/wrap` relatado como feito não chegou ao disco.** O dono escreveu «wo0008 aplicada e wrap feito», mas não havia commit do wrap nem «0.1.11» em STATUS/CHANGELOG/ROADMAP; o chat só viu porque procurou a versão nos três arquivos antes de escrever a WO seguinte. O registro entrou na wo0009. Sugestão ao kit: o `/wrap` gravar relatório na pasta-pai como o `/apply-wo` (com o commit), e o ritual do chat conferir a versão nos docs de estado, não só o `git log`.
- **2026-11-25 — Âncora que é título de seção quebra script que corta por título.** Na wo0010 a âncora «## 💬 Última conversa» fez o script do Code (que separa seções por linhas com `## `) parar no meio; a segunda rodada seguiu por idempotência, sem dano. Na mesma WO, o sha1 de DEPOIS pegou um `JsonViewer.jsx` gravado com `\r\r\n`. Lições: em WO, prefira âncora na linha de CONTEÚDO logo abaixo do título; e arquivo substituído inteiro leva sha1 de depois — foi o que segurou o CR duplicado.
- **2026-12-22 — Sugestão que só foi dita no chat ficou três semanas sem arquivo.** Em 2026-12-01 o dono pediu o panorama de tudo em aberto; o chat respondeu com seis recomendações novas e seis itens esquecidos da análise 261117, e não gravou nenhum. Só o pedido de transferência fez a varredura que achou a falta. O princípio «captura ideias» fala do que o DONO menciona; sugestão: dizer que a ideia do assistente entra no IDEAS no mesmo turno em que é dita, com a marca `[proposto pelo assistente]`.
- **2026-12-22 — «A ponte grava em `.claude/`» era medição do canal errado.** No merge da v1.172.0 o chat gravou `.claude/` pelo terminal (`device_bash`), sem tentar a ferramenta de gravação, e relatou «a ponte gravou sem problema». O terminal passa por fora da trava: o registro parecia medição a favor e era um contorno. Sugestão ao kit: a regra da v1.173.0 dizer pelo nome que o terminal da ponte também conta como «outra via», e que os projetos que «mediram que grava» confiram por qual canal mediram.
- **2026-12-26 — O roteiro do dono só existia no chat.** O STATUS dizia «roteiro de 14 itens, entregue no chat», e quando o dono pediu de novo, o texto já tinha saído do contexto da conversa; foi preciso reescrever quatro. Sugestão ao kit: roteiro entregue e ainda não respondido é pendência, e pendência mora em arquivo (aqui, um só, na pasta dos arquivos de teste).
- **2026-12-01 — Merge do KCM v1.172.0 por fusão de três vias, com o pacote anterior arquivado.** Em vez de comparar pacote novo × vivo a olho, o chat comparou pacote v1.160.1 (arquivado em `zz_notas-arquivadas/`) × pacote v1.172.0 (o que o kit mudou: 9 arquivos; os 14 modelos de `meta/` idênticos) e pacote v1.160.1 × vivo (o que é do projeto), e fundiu com `git merge-file` (vivo, base antiga, pacote novo): 5 conflitos, todos de linha especializada, e a conferência «toda linha do pacote que falta no resultado» saiu por script. Sugestão ao kit: guardar o pacote anterior é o que torna o merge mecânico — o `_UPDATE-PROMPT` podia mandar arquivá-lo (já manda) E usá-lo como base da fusão.
- **2026-12-01 — A ponte com o PC caiu no meio de uma WO de código.** O `device_bash` parou de responder e as ferramentas da ponte sumiram da sessão. Como o repositório é público, o trabalho seguiu no contêiner do chat a partir do clone do GitHub (mesmo commit do disco) — leitura e teste não pararam. Lições: (1) clone público é canal de reserva para LER e TESTAR, nunca para gravar; (2) bateria de teste do chat que mora só na VM some quando ela é renovada (a da fase 2 sumiu) — guardar os testes fora da VM; (3) a WO só chega ao disco pela ponte ou pelo download + dono.

## 🔧 Feedback para o ASU

> Observações sobre a ferramenta ASU em si (o Atualizador Automático de Scripts) — separado do Kit de Contexto, é outra ferramenta.
> **Encerrada em 2026-11-10:** o ASU foi desligado (DEC-011). As entradas abaixo ficam como histórico; os três pontos «não verificado» do asu0004 não serão mais conferidos.

- Nenhum problema ou limitação da ferramenta ASU em si foi encontrado até agora nas 5 instruções geradas (`2026-06-28_001_json-form-view.yaml`, `2026-07-01_001_json-table-ux.yaml`, uma anterior de atualização do Node, `260707-asu0001.yaml`, `260707-asu0002.yaml`). Todas usaram `replace_file` (reescrita completa do arquivo-alvo) em vez de patches cirúrgicos menores — isso funcionou bem porque o `JsonViewer.jsx` mudou estruturalmente demais para valer a pena um patch localizado a cada vez, mas é um padrão de uso a observar: se o arquivo continuar crescendo, `replace_file` vai ficar cada vez mais caro (todo o arquivo precisa ser reescrito por completo a cada ajuste pequeno). Considerar migrar para patches `replace_context_block` mais cirúrgicos assim que o `JsonViewer.jsx` estabilizar.
- **2026-07-07 — Validação de sintaxe antes de entregar `replace_file`:** a partir do `260707-asu0002.yaml`, passou a fazer parte do processo rodar o conteúdo do `new_content` pelo Babel (`transformSync` com `@babel/preset-react`) antes de gerar o YAML, além da checagem byte a byte já praticada desde a sessão anterior. Pega erros de sintaxe JSX/JS que a checagem byte a byte sozinha não pega (ela só garante que o texto extraído do YAML bate com o arquivo fonte, não que o arquivo fonte em si é válido). Vale manter como prática padrão para qualquer `replace_file`/`create_file` em `.jsx`/`.js` deste projeto.
- **2026-07-07 (sessão 3) — Primeiro uso de `replace_context_block` neste projeto (`260707-asu0003.yaml`, em `CsvViewer.jsx`) — funcionou bem e a checagem ficou mais rigorosa.** Diferente do `JsonViewer.jsx` (sempre `replace_file`, porque muda estruturalmente a cada sessão), o `CsvViewer.jsx` está estável há semanas e a mudança (navegação Tab) é pequena e localizada — caso de uso exatamente do que o `replace_context_block` foi feito para resolver. Como a instrução tinha 3 modificações cirúrgicas encadeadas na mesma execução (uma depende do resultado da anterior), a checagem byte-a-byte sozinha não bastava — antes de gerar o YAML, simulei a aplicação da instrução inteira em Python contra o arquivo real do mount (mesma lógica de before/after/new_content que a ferramenta usaria) e comparei o resultado final byte a byte com o arquivo esperado, além da validação de sintaxe via Babel. Vale generalizar essa prática (simular a instrução completa antes de entregar, não só validar anchors isoladamente) para qualquer ASU com mais de uma modificação no mesmo arquivo.
- **2026-11-07 — `261107-asu0004.yaml`: primeiro ASU que patcha Markdown e docs rolantes (STATUS/IDEAS).** Estratégias: `replace_line_pattern` (usando `.+`/`.*` no lugar de ã/—/box-drawing nas âncoras), `replace_context_block`, `insert_before_pattern`/`insert_after_pattern` e um `occurrence: 1` consciente (FIX-001, cujo `**Data:**` repete no FIX-002). A sandbox não tinha o mount: simulei contra cópias em disco de só 3 dos 5 arquivos. **Não verificado contra a ferramenta real:** (a) `replace_line_pattern` com `new_content` de várias linhas; (b) newline final em `insert_*`; (c) `insert_after_pattern` na última linha do arquivo (IDEAS). Conferir no dry-run e anotar aqui o resultado.

---

> **Fim do IDEAS.** Acréscimo entra sob o título da seção certa, nunca aqui embaixo: o fim do arquivo é a seção de feedback, e o que cai nela se perde do lugar dele.
