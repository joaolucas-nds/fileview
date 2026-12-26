# STATUS.md — Estado Atual

> Arquivo **rolante**: descreve só o AGORA. Item resolvido SAI daqui.
> Médio e longo prazo ficam no ROADMAP.

---

## Versão Atual
**[0.1.23]** — 2026-12-26 — Parte 5b da fase 5 (DEC-020): vista de cards para as listas do JSON (botão «Tabela | Cards»), com «Ordenar:», «Filtrar ▾» e «Campos ▾» na barra, imagem só a pedido, e os mesmos filtros, grupos e totais da tabela; o layout das seções passa a se chamar «Blocos»; Esc fecha o registro completo. Escrita e testada pelo chat; **falta aplicar a wo0025 (build e publicação) e a conferência na tela pelo dono** (roteiro de 15 itens).
**[0.1.22]** — 2026-12-25 — Parte 5a da fase 5 (DEC-020): o JSON que é uma lista de objetos abre como tabela na tela toda, e lista dentro de um objeto vira tabela embaixo dos campos dele; em Tabs e Painel, o filtro de uma tabela não passa mais para a outra (FIX-008). Build verde (`5fc8d5b`, wo0024); **falta a conferência na tela pelo dono** (roteiro de 7 itens).
**[0.1.21]** — 2026-12-25 — Modo Editar do Markdown não apaga mais conteúdo (DEC-019): bloco não tocado sai idêntico; link, imagem, tarefa, tabela e HTML sobrevivem no bloco editado; tarefas com caixa de marcar; sublinhado, destaque e cor passam a ser gravados; botão de link (🔗, Ctrl+K); saíram os botões de alinhar. Build verde (`a8cf308`, wo0023); **falta a conferência na tela pelo dono** (roteiro de 10 itens).
**[0.1.20]** — 2026-12-22 — Links da Prévia do Markdown abrem em outra aba; cinco bibliotecas do produto atualizadas por aviso de segurança (`npm audit --omit=dev`: 0). Build verde (`9011948`, wo0022); **falta a conferência na tela pelo dono** (roteiro de 5 itens).
**[0.1.19]** — 2026-12-22 — Abrir arquivo deixa na frente o primeiro da lista, inclusive um que já estava aberto (FIX-007); bloco de código do Markdown com «Copiar», nome da linguagem e cores; HTML do `.md` limpo, sem script (DEC-018). Build verde (`d58850b`, wo0021); **falta a conferência na tela pelo dono** (roteiro de 8 itens).
**[0.1.18]** — 2026-12-22 — Fase 4 da grade (DEC-017): agrupar em até 3 níveis na linha «Agrupar:» ou no ▾, totais por coluna numérica (soma, média, mín, máx) na linha de grupo e em «Total geral», «Só totais», editar a coluna agrupada leva a linha ao grupo novo; guardado por arquivo aberto. Build verde (`e774320`, wo0020); **conferido na tela pelo dono em 2026-12-26: 14/14 ok** `[relatado pelo dono]` (o tempo das 50 mil linhas agrupadas não foi informado). Fase 4 da grade fechada.
**[0.1.17]** — 2026-12-02 — Fase 3b da grade (DEC-015): aba «Padrões» no ▾ de coluna de texto (`aço`, `aço*`, `*terra`, `*metal*`, palavra a palavra, sem acento e sem caixa, três estados — o neutro fica guardado sem filtrar) e aba «Faixa» em coluna numérica (≥ e ≤); chips com padrões e faixa; número em formato pt-BR (`10,5`, `1.234,56`) vale na faixa e na ordenação. Build verde (`f03fb68`); **conferido na tela pelo dono em 2026-12-02: 7/7 ok** `[relatado pelo dono]`. Fase 3 da grade fechada.
**[0.1.16]** — 2026-12-01 — CSV separado por `;` (padrão do Excel em pt-BR) e tab regravados com o mesmo separador; arquivo de texto com BOM UTF-8 (CSV do Excel, JSON...) salva com o BOM (FIX-006). Build verde (`5eb0c27`); **conferido na tela pelo dono em 2026-12-01: 5/5 ok** `[relatado pelo dono]`.
**[0.1.15]** — 2026-12-01 — Abas: clique do meio na aba e no item da Sidebar fecha o arquivo (arquivo não salvo pede a mesma confirmação do ✕). Build verde (`85280b9`); **conferido na tela pelo dono em 2026-12-01: 4/4 ok** `[relatado pelo dono]`.
**[0.1.14]** — 2026-12-01 — Fase 3a da grade (DEC-015): ▾ no cabeçalho filtra por valores (três estados, contagem com os filtros das outras colunas, busca sem acento, até 200 valores), chips com «Limpar filtros», ordenação em níveis (Shift+clique, até 3), Alt+↓; linha editada fica à vista (o «+ Linha» não limpa mais a busca); filtros, busca e ordem guardados por arquivo aberto; o JSON ganha busca na tabela. Build verde (`2a81af6`); **conferido na tela pelo dono em 2026-12-01: 21/21 ok** `[relatado pelo dono]`. Fase 3a da grade fechada.
**[0.1.13]** — 2026-11-25 — Fase 2c da grade: a tabela do JSON (Formulário) usa o mesmo `DataGrid` do CSV — sem paginação (rola por dentro), ordenar pelo cabeçalho, célula selecionada com teclado, valor que não serve ao tipo deixa o campo aberto com borda vermelha; o registro completo abre pelo nº da linha ou Shift+Enter (DEC-014). Build verde (`9dc4f65`); **conferido na tela pelo dono em 2026-11-30: 10/10 ok.** Fase 2 da grade fechada.
**[0.1.12]** — 2026-11-25 — Fase 2b da grade: o CSV usa o `DataGrid` compartilhado (TanStack Table v8) — largura de coluna fixa, célula selecionada com teclado (setas, Enter/F2/digitar edita, Enter grava e desce, Delete limpa), vazio não vale 0 na ordenação. Build verde; **conferido na tela pelo dono em 2026-11-25: 1 a 9 ok; 50 mil linhas abrem em poucos segundos e rolam sem travar.**
**[0.1.11]** — 2026-11-23 — Fase 2a da grade: desfazer e refazer por arquivo (Ctrl+Z / Ctrl+Y, botões ↶ ↷). **Conferido na tela pelo dono em 2026-11-25: 7/7 ok.** *(Registro feito pela wo0009: o `/wrap` da wo0008 não chegou ao disco.)*
**[0.1.10]** — 2026-11-17 — Fase 1 da grade (DEC-013): fechar com alteração não salva pergunta; CSV com lixeira + Desfazer, «+ Linha» visível com filtro, 3º clique tira a ordenação; CSV e JSON regravam no formato do arquivo (fim de linha, recuo, quebra final). Build verde; **conferido na tela pelo dono em 2026-11-20: 7/7 ok.**
**[0.1.9]** — 2026-11-17 — JSON: edição que não serve ao tipo não grava mais (era `null`/`0` em silêncio) e chave com ponto passa a ser editável (FIX-004); CSV: abrir uma célula não rearranja mais a tabela (FIX-005). Build verde; **conferido na tela pelo dono em 2026-11-17: 13/13 ok.**
**[0.1.8]** — 2026-11-11 — PDF no visualizador nativo do navegador (`<iframe>`), sem `pdfjs-dist` (DEC-012). Build verde; **conferido na tela pelo dono em 2026-11-12: 6/6 ok.**
**[0.1.7]** — 2026-11-11 — Abas: cada arquivo aberto tem rolagem e estado de UI próprios (FIX-003). **Conferido na tela pelo dono: 6/6 ok.**
**[0.1.6]** — 2026-07-07 — CSV: navegação por Tab entre células durante a edição. **Confirmado aplicado** (o `CsvViewer.jsx` do snapshot do Projeto de 2026-11-06 contém `commitValue`/`commitAndMove`, o handler de Tab e o rodapé novo). O commit posterior `f626337` ("correcao asu0003", 2026-07-24) não foi inspecionado — ver Backlog.
**[0.1.5]** — 2026-07-07 — JSON Formulário: edição inline no `RowDetailModal` e nas células do `ArrayTable`. **Confirmado aplicado** (conferido no disco: `JsonViewer.jsx` bate com o `260707-asu0002.yaml`).

## ✅ Funcionando
- **Markdown:** preview renderizado (igual ao Claude), editor WYSIWYG Tiptap completo (toolbar + BubbleMenu ao selecionar texto), modo fonte (textarea dark); o Editar preserva o arquivo (só o bloco editado é reescrito), com links, imagens e tarefas; bloco de código com cores, nome da linguagem e «Copiar» na Prévia; HTML do arquivo limpo (sem script)
- **JSON — Árvore:** árvore recursiva colapsável, cores por tipo de dado, edição inline de valores folha (double-click + Enter/Esc), formatar/minificar
- **JSON — Formulário:** chaves de 1º nível viram blocos/abas/painel; listas do JSON também em cards (0.1.23); listas de objetos viram tabela, inclusive a que é o arquivo inteiro e a que está dentro de um objeto (0.1.22), no `DataGrid` (o mesmo do CSV, desde 0.1.13): sem paginação, rola por dentro com o cabeçalho preso, ordena pelo cabeçalho, célula selecionada com teclado, edição com validação de tipo (inválido deixa o campo aberto, borda vermelha); **o nº da linha (ou Shift+Enter) abre o `RowDetailModal` com o registro completo, também editável** (textarea para string, input para number/boolean/null); campos primitivos (Blocos/Tabs/Painel) editáveis com duplo clique; toda edição grava pelo índice ORIGINAL da linha; sub-switcher `Blocos | Tabs | Painel` persistido em localStorage; cards de tabela ocupam a largura total da grade
- **CSV:** tabela no `DataGrid` (o mesmo do JSON): cabeçalho preso, largura de coluna fixa, célula selecionada com teclado (setas, Enter/F2/digitar edita, Enter grava e desce, Tab avança, Delete limpa), ordenação em até 3 níveis (Shift+clique), filtro por coluna no ▾ (valores com contagem, padrões, faixa ≥ ≤) com chips, busca sem acento, + Linha, lixeira com Desfazer, linha editada fica à vista, agrupar em até 3 níveis com totais e «Só totais»; filtros, busca e ordem guardados por arquivo aberto; regrava no formato do arquivo (separador, fim de linha, quebra final, BOM). Vale para a tabela do JSON o que é da grade (filtro, busca, níveis, grupos e totais)
- **PDF:** visualizador nativo do navegador dentro da aba do FileView (`<iframe>` com a Blob URL, DEC-012) — zoom, Ctrl+roda, busca, seleção de texto, impressão e miniaturas vêm do navegador. Só leitura (DEC-004).
- **GitHub Pages:** deploy automático via GitHub Actions (`.github/workflows/deploy.yml`, Node 24) — build roda no servidor do GitHub, publica apenas o `dist/`. Confirmado funcionando em produção em `https://joaolucas-nds.github.io/fileview/`.
- **Sidebar:** lista de arquivos abertos, indicador de modificado (dot laranja), fechar por arquivo (✕ ou clique do meio), drag-and-drop lateral
- **Tabs:** troca de arquivo ativo, fechar por tab (✕ ou clique do meio), indicador de modificado (● laranja); cada aba com rolagem e estado de UI próprios desde 0.1.7 (voltar a uma aba reabre do topo — lembrar a posição está no IDEAS)
- **Multi-arquivo:** múltiplos arquivos abertos simultaneamente, modos independentes por arquivo
- **Drop global:** arrastar arquivo em qualquer parte da tela
- **Outros formatos:** .yaml, .yml, .xml, .svg, .txt, .env, .toml, .log abrem em SourceEditor (textarea dark editável)
- **Salvar:** botão "Salvar ↓" aparece quando `isDirty`; dispara download do arquivo
- **Sistema de documentação (meta/) — modo Code desde 2026-11-10 (DEC-011), método C desde 2026-12-01 (DEC-016):** CEREBRO.md (base KCM v1.173.0) + 10 docs + `SPEC.md` + `workorders/` + logs; `CLAUDE.md`, `.claude/` (skills `/apply-wo`, `/wrap`, `/sondar`) e `INSTRUCOES-DO-PROJETO.md` na raiz. ASU desligado.

## 🔧 Em Progresso
- **Alarme do método C (DEC-016):** erros que chegaram a um commit — 0 por WO, 0 por bloco; WOs paradas seguidas por conteúdo — 0 (a wo0023 parou uma vez, em 2026-12-23, por falha de segurança no código do chat achada pelo Code antes do commit; refeita, foi aplicada em 2026-12-25). Um erro que chegue a commit, ou duas paradas seguidas, suspende o método: a WO seguinte vai na forma «edições» e o dono decide.
- **0.1.23 (fase 5, parte 5b):** gravada pelo chat; a `wo0025` faz o build e publica. Depois, o roteiro do dono (15 itens).
- **Roteiros do dono (0.1.19 à 0.1.23, 45 itens):** estão todos em `../261112-roteiro-teste/ROTEIROS-PENDENTES.md` (fora do repo).
- **0.1.22 (fase 5, parte 5a):** publicada; falta o roteiro do dono (7 itens).
- **0.1.21:** publicada; falta o roteiro do dono (10 itens).
- **0.1.20:** publicada; falta o roteiro do dono (5 itens).
- **0.1.19:** publicada; falta o roteiro do dono (8 itens).
- **Volta atrás combinada:** se o visual nativo do PDF não agradar, a opção C (abrir o PDF numa aba nova do navegador) está registrada em IDEAS → Adiadas.

## ❌ Quebrado / Com Problema
- Nenhum bug conhecido no produto além do que está no Backlog.

## 📋 Backlog (curto prazo — itens acionáveis)
- [ ] **Vite 5 → versão maior nova:** os avisos que restam no `npm audit` (um «critical») são do Vite 5 e do esbuild dele, e só valem para o servidor de desenvolvimento (`npm run dev`); o site publicado não os leva. O «critical» exige o servidor exposto na rede: não rodar com `--host`. Troca de versão maior: decidir à parte `[medido pelo chat em 2026-12-22]`.
- [ ] **Ações do GitHub Actions em Node 20:** `checkout`, `setup-node`, `configure-pages` e `deploy-pages` na v4 (e o `upload-artifact@v4`, que o `upload-pages-artifact@v3` usa) miram o Node 20, descontinuado; hoje o GitHub as roda à força no Node 24 e o deploy passa. Conserto: subir as versões em `.github/workflows/deploy.yml`, numa WO `[relatado pelo Code nas wo0023 e wo0024]`.
- [ ] **Busca Ctrl+F no SourceEditor** — highlight de ocorrências no textarea.
- [ ] **Tooltips customizados** na toolbar do editor MD.
- [ ] **JSON: edição que falha some calada** — o `handleUpdate` do `JsonViewer.jsx` termina em `catch {}` vazio (item J7 da análise 261117, nunca tratado; conferido no código em 2026-12-22). Não há caso conhecido que caia ali; o conserto é avisar em vez de engolir.
- [ ] **Confirmar o titular do `LICENSE` (MIT):** hoje `Copyright (c) 2026 joaolucas-nds` (o dono do remoto) — `[não confirmado pelo dono]`; se for outro nome, troca de uma linha.
- [ ] **Atualizar o `README.md` e decidir a versão do `package.json`** — README sem o modo Formulário, edição inline e Tab do CSV; `package.json` ainda em `0.1.0` (a versão do produto é a do topo do CHANGELOG). Decidir se a versão do package acompanha o CHANGELOG.

## 💬 Última conversa
**2026-12-26 (chat, wo0025)** — Transferência conferida (`cfde747`, 7 arquivos). Roteiro da 0.1.18: 14/14 `[relatado pelo dono]`, fase 4 fechada. 0.1.23 escrita (5b, cards): 56 verificações novas + regressão 289/289, build e Chrome. Próximo: aplicar a wo0025; roteiro da 0.1.23.

**2026-12-26 (chat, transferência)** — wo0024 conferida (`5fc8d5b`, 10 caminhos = inventário + a WO; build e deploy verdes). Os roteiros da 0.1.18 à 0.1.22 só existiam no chat: reescritos num arquivo e conferidos no Chrome com o código publicado. Conversa transferida: `../261226-HANDOFF-BRIEF.md`. Próximo: roteiro da 0.1.18; depois a 5b (cards).

**2026-12-25 (chat, wo0024)** — Bloco da spec conferido (`41decde`). O dono escolheu (a) em D1 a D5: DEC-020. 0.1.22 escrita (5a); no caminho, achado e corrigido o filtro que passava de uma seção para outra (FIX-008). 26 verificações novas + regressão 263/263, build e Chrome. Circular do KCM sobre entrega no chat absorvida no CEREBRO. Próximo: aplicar a wo0024; roteiros da 0.1.18 à 0.1.22; depois a 5b.

**2026-12-25 (chat, spec da fase 5)** — wo0023 conferida (`a8cf308`, 17 caminhos = inventário + a WO; prova de segurança repetida pelo Code, 14 casos). Spec da fase 5 escrita, com cinco decisões para o dono; no caminho, medido que lista na raiz do JSON não vira tabela. Próximo: D1 a D5; roteiros da 0.1.18 à 0.1.21.

**2026-12-25 (chat, wo0023 refeita)** — A 1ª entrega da wo0023 (2026-12-23) parou no Code: HTML do arquivo rodava script na 1ª edição (reproduzido pelo chat no app inteiro). Corrigido na raiz; no mesmo lote, botão de link e fim dos botões de alinhar. wo0022 conferida (`9011948`). 298/298, 700 blocos reais, e Chrome. Circular do KCM (comando pronto no passo manual) no CEREBRO. Próximo: aplicar a wo0023; roteiros da 0.1.18 à 0.1.21; spec da fase 5.

**2026-12-22 (chat, conversa 2, wo0022)** — wo0021 conferida (`d58850b`, 16 caminhos = inventário + a WO). 0.1.20 escrita: links em outra aba e dependências; 263/263, e o Editar comparado antes e depois no Chrome (mesma saída). Achado: o Editar perde links e imagens (Quebrado). Próximo: aplicar a wo0022; roteiros da 0.1.18, 0.1.19 e 0.1.20; 0.1.21.

**2026-12-22 (chat, conversa 2, wo0021)** — wo0020 conferida (`e774320`, 14 caminhos = inventário + a WO). 0.1.19 escrita: abrir arquivo, bloco de código e HTML limpo; 24 verificações novas (falham no código de antes) + regressão 237/237, e conferida num Chrome real. Próximo: aplicar a wo0021 e os roteiros da 0.1.18 e da 0.1.19.

**2026-12-22 (chat, conversa 2, wo0020)** — Bloco da transferência conferido (`6c53c33`). Fase 4 escrita: motor próprio (`grid/group.js`), 75 verificações novas + regressão 162/162, e conferida pelo chat num Chrome real (foco, alturas, `Ctrl+Z`). A 1ª tentativa do Code não achou a WO (a ponte do chat caiu e o zip não foi extraído; não é parada por conteúdo): o chat gravou na pasta depois. Nota do dono absorvida: abrir arquivo e copiar bloco de código (Backlog, 0.1.19). Próximo: aplicar a wo0020 e o roteiro da 0.1.18.

**2026-12-22 (chat, wo0019)** — Merge do KCM v1.173.0 (delta pequeno: a regra de `.claude/` e a leitura do painel pela ferramenta do Projeto; as Instruções não mudaram, nada a colar no painel). Fase 4 decidida pelo dono (DEC-017). wo0019 aplicada (`40c49b7`, 14 caminhos = inventário + a WO): merge fechado, alarme do método C zerado. Conversa transferida: `../261222-HANDOFF-BRIEF.md`. Próximo: código da fase 4 (`wo0020`).

**2026-12-02 (chat, wo0018)** — Bloco do registro da 0.1.16 conferido (`484b258`). Fase 3b escrita e testada pelo chat: motor 20/20, tela 26/26 (os dois falham contra o código de antes); regressão 65/65, 23/23, 6/6, 10/10, 12/12. wo0018 aplicada (`f03fb68`, build verde, 9 caminhos = inventário + a WO) e roteiro 7/7 `[relatado pelo dono]`: fase 3 fechada. Próximo: spec da fase 4.

**2026-12-01 (chat, wo0017)** — Bloco do fechamento do merge conferido (`5e3463c`). Conserto do CSV com `;` e do BOM (FIX-006): o BOM se perdia na ABERTURA (`file.text()`), não no Papa como o STATUS dizia. Teste do chat 10/10 + regressão 65/65, 23/23, 6/6, 12/12. wo0017 aplicada (`5eb0c27`, build verde, 8 caminhos = inventário + a WO) e roteiro 5/5 `[relatado pelo dono]`. Alarme do método C segue zerado. Próximo: a 3b.

**2026-12-01 (chat, merge do KCM v1.172.0 + wo0016)** — 0.1.14 (21/21) e 0.1.15 (4/4) conferidas pelo dono `[relatado pelo dono]`. Merge do KCM v1.172.0 por fusão de três vias; **método C adotado (DEC-016)** — o chat gravou tudo, e a wo0016 (conferência) versionou (`cbb4ed5`, conferida pelo chat contra o inventário: 17/17 caminhos). Instruções coladas no painel pelo dono e lidas pelo chat: merge fechado. Próximo: o conserto do CSV com `;` (ver Quebrado) ou a 3b.

**2026-12-01 (chat, wo0015)** — wo0014 aplicada pelo Code (`2a81af6`, build verde). wo0015 escrita: clique do meio fecha aba e item da Sidebar (teste do chat 12/12). Achado: CSV com `;` é regravado com `,` (ver Quebrado). Panorama de tudo que está em aberto entregue no chat. Próximo: roteiros da 0.1.14 e 0.1.15.

**2026-12-01 (chat, wo0014)** — Fase 3a escrita e testada pelo chat (jsdom: CSV 65/65, JSON 23/23, 3 mil linhas 6/6; motor com 50 mil linhas medido sem DOM). Próximo: roteiro do dono da 0.1.14, depois a WO da 3b.

**2026-11-30 (chat, wo0012)** — Spec da fase 3 escrita e decidida pelo dono (DEC-015, as quatro recomendações). Próximo: WO da 3a.

**2026-11-30 (chat, wo0011)** — 0.1.13 conferida 10/10 `[relatado pelo dono]`; fase 2 fechada. Conversa transferida: `../261130-HANDOFF-BRIEF.md`. Próxima: spec da fase 3.

**2026-11-25 (chat + Code, wo0008–wo0010)** — Fase 2 da grade: 0.1.11 desfazer por arquivo (conferida 7/7), 0.1.12 `DataGrid` no CSV (`686097c`, conferida 1–9 + 50 mil linhas), 0.1.13 `ArrayTable` no `DataGrid` (DEC-014, wo0010, `9dc4f65`).

**2026-11-11 (chat + Code, wo0003)** — DEC-012: PDF no visualizador nativo do navegador (`<iframe>`), `pdfjs-dist` removido (commit `3b9cea3`, empurrado), versão 0.1.8. Build verde; conferência na tela pendente (roteiro do dono). Detalhe em `logs/2026-11-11.md`.

**2026-11-11 (chat + Code, wo0002)** — FIX-003: `key={activeFile.id}` em `ViewerRouter.jsx` (commit `3d108e5`, empurrado), versão 0.1.7. Build verde; conferência na tela pendente (roteiro do dono). Voltar a uma aba reabre do topo; lembrar a posição virou ideia no IDEAS. Detalhe em `logs/2026-11-11.md`.

**2026-11-10 (anterior, chat)** — Só processo, **nenhum código do produto alterado**. Merge do KCM v1.135.0 + migração ASU → modo Code (DEC-011): `CLAUDE.md`, `.claude/`, `INSTRUCOES-DO-PROJETO.md` (commit `6925a88`); CEREBRO/CONTEXT/GLOSSARY/LOG-TEMPLATE/.gitignore/.flatdropignore reescritos pelo chat e versionados por esta wo0001; `meta/ASU/` fora do repo. Resolvidos de passagem: `f626337` era só docs (`git show --stat`), `HISTORICO.md` já tinha saído, `PROJECT_INSTRUCTIONS.md` virou `INSTRUCOES-DO-PROJETO.md`. Próximo passo: escolher a frente de produto — o bug do scroll por aba (Quebrado) é candidato. Detalhe em `logs/2026-11-10.md`.

**2026-11-12 (chat + Code, wo0004)** — Só doc: 0.1.8 conferida na tela pelo dono (6/6 ok); «Em Progresso» sem pendência (commit `32635fe`, empurrado). As duas linhas acima que ainda dizem «conferência na tela pendente» (wo0003 e wo0002) estão superadas: ambas foram conferidas 6/6 (ver Versão Atual). Próximo passo: escolher a frente de produto (abas, Ctrl+roda como zoom de texto, ou roteiro do CSV Tab/JSON inline). Detalhe em `logs/2026-11-12.md`.
