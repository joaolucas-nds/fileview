# SPEC — Fase 4 da grade de dados: agrupar em níveis com totais

> **Origem:** DEC-013 (fase 4) e `meta/analises/261117-ANALISE-ux-tabelas-e-json.md` (M5 — agrupar; e a pergunta da linha «Escopo» sobre onde guardar a configuração). ROADMAP, linha «Fase 4».
> **Status:** IMPLEMENTADA (2026-12-22, 0.1.18, `wo0020`; falta a conferência na tela) — o dono escolheu as cinco recomendações (D1 a, D2 a, D3 a, D4 a, D5 a; DEC-017). Motor: lista própria, por medição; teto de 500 mantido.
> **Vale para:** o `DataGrid` — CSV e arrays de objetos do JSON de uma vez.
> **Referência lida em 2026-12-02:** Mapoteca `src/lib/views/grouping.ts` (agrupar puro: lista plana de grupo/linha, até 3 níveis, grupos por valor ou por tamanho, recolhidos por chave), `src/lib/components/GroupSortBar.svelte` (linha fixa «Agrupar · Ordenar» com uma pílula por nível; «Só totais») e `DataTable.svelte` (linha de grupo da mesma altura das outras; clique recolhe/expande, Alt+clique faz o nível inteiro; «agrupar por esta» no menu da coluna; até 3 níveis).

## Problema
Com o filtro da fase 3 dá para achar linhas, mas não para RESUMIR: «quantas linhas por cidade?», «quanto soma o valor em cada cidade, e dentro dela por nome?» ainda pedem levar o arquivo para uma planilha. A Mapoteca resolveu com grupos em até 3 níveis, linha de grupo que recolhe e totais na própria linha.

## Critérios de aceite (o que o dono vê)
- [ ] Dá para agrupar por uma coluna, depois por uma segunda e uma terceira (até 3 níveis), e desfazer cada nível sozinho. Onde se faz isso: **D1**.
- [ ] Cada grupo vira uma linha de grupo da mesma altura das outras, com ▸/▾, o nome da coluna, o valor (vazio aparece como «(vazio)») e a contagem («12 linhas»). Os subgrupos ficam recuados embaixo do grupo de cima.
- [ ] Clique na linha de grupo recolhe ou expande; **Alt+clique** recolhe ou expande todos os grupos daquele nível. Há «Recolher tudo» e «Expandir tudo».
- [ ] Os grupos de um nível vêm pela ordem do valor (crescente; números como números, `10,5` inclusive); dá para inverter e para ordenar pela quantidade de linhas.
- [ ] Dentro de cada grupo, as linhas seguem a ordenação em níveis da fase 3 (clique e Shift+clique no cabeçalho).
- [ ] O filtro, a busca e os chips da fase 3 valem antes do agrupar: o grupo só conta e mostra as linhas que passam; grupo sem linha não aparece.
- [ ] Totais: **D2**.
- [ ] Edição de célula com grupos ligados: **D3**.
- [ ] «Só totais»: **D4**.
- [ ] Trocar de aba de arquivo e voltar mantém os grupos e o que estava recolhido: **D5**.
- [ ] Nada do que a fase 2 e a fase 3 conferiram muda: edição pelo índice original (FIX-002), Tab/Enter na ordem VISÍVEL (pulam as linhas de grupo), larguras fixas, + Linha, lixeira + Desfazer, Ctrl+Z do arquivo, formato do arquivo, filtro por valores/padrões/faixa, chips, níveis de ordenação, linha à vista.

## Decisões do dono (a recomendação, primeira de cada uma, foi a escolhida nas cinco — DEC-017)

**D1 — Onde se escolhe o agrupamento.**
- **Recomendado: (a) uma linha fixa «Agrupar:» na barra da grade, sempre à vista, com uma pílula por nível**, mais «Agrupar por esta coluna» dentro do ▾ de cada coluna. A pílula mostra a coluna e a ordem dos grupos (↑ ↓ · por quantidade); clique nela troca, ✕ tira, e um «+» acrescenta o próximo nível. Na Mapoteca a linha nunca aparece nem some, para a tabela não pular quando se liga um grupo, e quem olha sabe por que a lista está agrupada. Custo: no CSV a barra da grade passa a ficar sempre visível (hoje só aparece com filtro ligado), uma linha a mais de altura.
- (b) Só pelo ▾ de cada coluna, com o agrupamento virando chip na barra (que aparece quando há grupo). Não gasta altura; mas ordem dos níveis e «por quantidade» ficam escondidos, e a tabela pula ao ligar o primeiro grupo.

**D2 — Que totais aparecem.**
- **Recomendado: (a) a contagem sempre, e por coluna numérica um total escolhido no ▾ dela (nenhum · soma · média · mín · máx), começando em «nenhum».** O total aparece na linha de grupo, na célula daquela coluna (alinhado com os valores embaixo), e numa linha «Total geral» no pé da grade, quando há algum total escolhido. Começar em «nenhum» evita somas sem sentido (somar a coluna `id`).
- (b) Soma automática em toda coluna numérica. Zero clique, mas mostra a soma do `id` e do `ano`.
- (c) Só a contagem. Mais simples; deixa de fora o «quanto soma por cidade».

**D3 — Editar com grupos ligados.**
- **Recomendado: (a) editar continua igual; se a célula editada é de uma coluna de agrupamento, a linha vai para o grupo novo, o grupo de destino abre se estava recolhido, e a seleção vai junto com ela.** É o que os números pedem: o grupo diz a verdade sobre os dados.
- (b) A linha editada fica no grupo antigo, com o ponto âmbar (como a linha «à vista» da fase 3), até o agrupamento mudar. Coerente com a D2 da fase 3, mas o grupo e a contagem passam a mentir até lá.
- (c) Bloquear a edição das colunas de agrupamento enquanto há grupo. Simples; obriga a desagrupar para corrigir um valor.

**D4 — Modo «Só totais».**
- **Recomendado: (a) sim** — um botão na linha «Agrupar» esconde as linhas de dados e deixa só as de grupo (e o Total geral): a tabela vira um resumo. Custo pequeno, porque as linhas de grupo já existem; é o Painel da Mapoteca.
- (b) Não por agora; recolher tudo dá quase o mesmo (sem o Total geral).

**D5 — Por quanto tempo o agrupamento fica guardado.**
- **Recomendado: (a) como os filtros da fase 3 — por arquivo aberto, em memória, até fechar o arquivo** (DEC-015 D3). Uma regra só para tudo que é «estado da grade».
- (b) Lembrar também depois de recarregar a página, por nome do arquivo (`localStorage`). Útil para um arquivo que se abre todo dia; mas dois arquivos de mesmo nome em pastas diferentes dividiriam o agrupamento, e o filtro continuaria sumindo ao recarregar (duas regras diferentes para o mesmo «estado da grade»).

## Decisões já tomadas (técnicas, do chat — o dono pode contestar)
- **Até 3 níveis** (como a Mapoteca e o Airtable).
- **Valor do grupo = o texto da célula** (`toText`, o mesmo do filtro): CSV e JSON agrupam igual; objeto no JSON agrupa pelo JSON dele em texto.
- **Linha de grupo da mesma altura das outras**, fora da ordem de Tab/Enter/setas (o teclado anda só nas linhas de dados visíveis); ←/→ numa linha de grupo não existe nesta fase.
- **Coluna com muitos valores:** agrupar por uma coluna com mais de 500 valores diferentes (com os filtros atuais) fica apagado no menu, com o motivo — agrupar pelo `id` de 50 mil linhas daria 50 mil linhas de grupo. O teto é estimativa: a WO mede com o `teste-50k.csv` e ajusta.
- **Subgrupo único não se esconde** (a Mapoteca esconde, porque a hierarquia dela tem níveis que se repetem; num CSV qualquer, esconder confundiria).
- **Lógica:** o TanStack Table v8 tem `getGroupedRowModel` e `getExpandedRowModel`; a WO decide entre ele e uma lista plana própria (como o `buildFlat` da Mapoteca), medindo com 50 mil linhas. O motor de filtro continua um só (`grid/filter.js`).

## Fora de escopo
- Vista de cards (fase 5).
- Agrupar por faixas de número ou por mês de data («0–100», «2026-11»).
- Totais de texto (mais frequente, distintos) e fórmulas.
- Arrastar para reordenar os níveis (a pílula troca a coluna; reordenar = tirar e pôr de novo).
- Esconder, reordenar ou redimensionar colunas.
- Virtualização de linhas (só se medir travamento).

## Passos (depois das decisões)
1. DEC-017 com as escolhas D1–D5.
2. WO da fase 4 (uma só, se o roteiro couber em ~15 itens; senão 4a = grupos e recolher, 4b = totais e «Só totais»), com teste jsdom e roteiro do dono, incluindo o `teste-50k.csv` agrupado por cidade.
