# SPEC — Fase 3 da grade de dados: filtro por coluna com facetas e chips + ordenação em níveis

> **Origem:** DEC-013 (fase 3) e `meta/analises/261117-ANALISE-ux-tabelas-e-json.md` (M1, M2, M3, M4, M8). ROADMAP, linha «Fase 3».
> **Status:** DECIDIDA (2026-11-30) — o dono escolheu as quatro recomendações (D1–D4, DEC-015). Próximo: WO da 3a (`wo0014` — o 0013 ficou com o registro de 2026-12-01), depois a da 3b.
> **Vale para:** o `DataGrid` — logo, CSV e arrays de objetos do JSON de uma vez (uma grade só, um motor de filtro só).
> **Referência lida em 2026-11-30:** Mapoteca `src/lib/filter/spec.ts` (motor único `evaluate`, condições `set`/`pattern`/`range`, `fold`), `src/lib/components/ColumnFilter.svelte` (menu e filtro da coluna, três estados, contagem com os filtros das OUTRAS colunas, aplica na hora), `src/lib/components/DataTable.svelte` (chips por coluna, Shift+clique soma nível, ↑¹ ↓²).

## Problema
Hoje a grade só filtra por um texto em todas as colunas (busca do CSV; o JSON nem isso) e ordena por uma coluna. Para achar «as linhas de Recife com valor acima de 10, sem as de Fabio» é preciso rolar e olhar. A Mapoteca já resolveu isso com filtro por coluna em três estados, contagem e chips — e registrou que motores de filtro paralelos matam o projeto (M8).

## Critérios de aceite (o que o dono vê)

**3a — filtro por valores, chips e ordenação em níveis**
- [ ] Cada cabeçalho tem um ▾; ele abre o filtro da coluna logo abaixo, sem tirar a grade do lugar.
- [ ] O filtro lista os valores da coluna (vazio aparece como «(vazio)»), cada um com a contagem de linhas que aparecem com os filtros das OUTRAS colunas. Uma caixa de busca no topo filtra a lista (sem acento e sem caixa: «sao» acha «São Paulo»).
- [ ] Cada valor tem três estados: neutro · **inclui** (+) · **exclui** (−). Clique anda neutro → inclui → exclui → neutro; botão direito anda ao contrário. Botões «incluir os mostrados», «excluir os mostrados», «limpar a coluna».
- [ ] Aplica na hora: cada clique já muda a grade atrás. A lista do filtro aberto não se reordena nem some valor enquanto se clica.
- [ ] Coluna com muitos valores diferentes (ex.: `id` com 50 mil): a lista mostra os primeiros 200 que a busca acha e avisa «refine a busca» — não trava.
- [ ] Com algum filtro ligado, aparece uma barra de **chips** acima da grade: um por coluna filtrada («cidade: é Recife, Natal · não é Belém ✕») e um para a busca do CSV. Clique no chip reabre o filtro daquela coluna; ✕ tira. «Limpar filtros» tira todos.
- [ ] O ▾ da coluna filtrada fica destacado (cor de acento).
- [ ] A contagem «N / total linhas» reflete todos os filtros juntos (E entre colunas).
- [ ] **Ordenação em níveis:** clique no nome da coluna continua como hoje (crescente → decrescente → sem ordem, só ela). **Shift+clique** soma a coluna como próximo nível (até 3), inverte, ou tira. Com mais de um nível, o cabeçalho mostra ▲¹ ▼².
- [ ] Teclado: com uma célula selecionada, **Alt+↓** abre o filtro da coluna dela; Esc fecha o filtro e volta à célula.
- [ ] Tudo que a fase 2 conferiu continua: edição pelo índice original com filtro e ordem (FIX-002), Tab/Enter na ordem VISÍVEL, larguras fixas, + Linha, lixeira + Desfazer, Ctrl+Z do arquivo, formato do arquivo.

**3b — padrões e faixas (fim da fase, M3)**
- [ ] Aba «padrões» no filtro de coluna de texto: `aço` (palavra exata), `aço*` (começa), `*terra` (termina), `*metal*` (contém), palavra a palavra, sem acento e sem caixa; cada padrão também em três estados (o neutro fica guardado sem filtrar).
- [ ] Coluna numérica (todos os valores não vazios são números): campos **≥** e **≤**.
- [ ] Chips mostram padrões e faixas («valor: ≥ 10»).

## Decisões de design (D1–D4 decididas pelo dono em 2026-11-30 — DEC-015)
- **Um motor de filtro só (M8):** um módulo puro `src/components/grid/filter.js` com `fold`, `matchPattern` e `passes(cond, texto)`, usado pelo `filterFn` das colunas e pela busca global. As condições guardam TEXTO (o `toText` da grade), então CSV e JSON filtram igual. Tipos: `set` (inclui/exclui — 3a), `pattern` e `range` (3b). E entre colunas; dentro da coluna, inclui = OU entre os incluídos, exclui tira.
- **Lógica do TanStack:** `columnFilters` + `filterFn` próprio por coluna; contagem por `getFacetedRowModel`/`getFacetedUniqueValues` (o TanStack já calcula a faceta de uma coluna com os filtros das OUTRAS); multi-sort ligando `enableMultiSort` com `isMultiSortEvent: e => e.shiftKey` e `maxMultiSortColNum: 3`. O visual (▾, painel, chips) é nosso.
- **A busca global passa a ser sem acento** (`fold`), como os valores do filtro.
- **Facetas sob demanda:** a lista de valores só é calculada quando o ▾ abre (50 mil linhas medidas rolam bem; contar valores a cada tecla não precisa existir).
- **O painel do filtro é um popover** preso ao cabeçalho, que não sai da janela (encosta na borda) e fecha com Esc ou clique fora — sem modal escurecendo a tela.
- ✅ **D1 — onde mora o filtro:** ▾ no cabeçalho abrindo o painel (padrão Excel/Mapoteca, não gasta altura). *Descartada:* linha de filtros fixa abaixo do cabeçalho.
- ✅ **D2 — linha editada que deixa de passar no filtro:** fica à vista até o filtro (ou a busca) mudar, com um ponto de aviso no nº da linha — editar não faz a linha «fugir» da mão. A linha nova do «+ Linha» entra do mesmo jeito, então o «+ Linha» **deixa de limpar a busca e os filtros** (muda o comportamento da 0.1.10). *Descartada:* sumir na hora.
- ✅ **D3 — trocar de aba:** filtros, busca e ordem ficam guardados por arquivo aberto, em memória (no `AppContext`, pela id do arquivo e, no JSON, pela seção), até fechar o arquivo. Hoje a ordem se perde porque o `ViewerRouter` remonta a grade (FIX-003) — a remontagem continua; o estado é que passa a morar fora dela. Não sobrevive a recarregar a página. *Descartada:* perder como hoje.
- ✅ **D4 — fatiar:** 3a (valores + chips + níveis + D2 + D3) e 3b (padrões + faixas) em WOs separadas, cada uma com teste jsdom e roteiro do dono. *Descartada:* tudo numa WO.
- **JSON ganha a busca global** na mesma barra (hoje só o CSV tem) — recomendado, a barra é da grade.

## Fora de escopo
- Agrupar e totais (fase 4); vista de cards (fase 5).
- Esconder, reordenar ou redimensionar colunas.
- Filtro e ordem que sobrevivem a fechar o arquivo ou recarregar a página.
- OU entre colunas, filtro por data, expressões.
- Virtualização de linhas (só se medir travamento).

## Passos (depois das decisões)
1. **3a** — `grid/filter.js` + filtro de valores + chips + níveis de ordenação + D2 (linha editada fica à vista) + D3 (estado por arquivo aberto). Teste jsdom (CSV e JSON) + roteiro do dono, incluindo `teste-50k.csv` na coluna `id`.
2. **3b** — padrões e faixas. Teste + roteiro.
