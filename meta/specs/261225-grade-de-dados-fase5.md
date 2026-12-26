# SPEC — Fase 5 da grade de dados: cards para os registros do JSON

> **Origem:** DEC-013 (fase 5) e a opção D de `meta/analises/261117-ANALISE-ux-tabelas-e-json.md` («galeria tipo Airtable/Notion: cada objeto do array vira um card, com campo-título e campos visíveis escolhidos; mesmos filtros e agrupamentos da grade»). Pedido do dono de 2026-11-17: «cards para campos repetidos como um banco».
> **Status:** DECIDIDA pelo dono em 2026-12-25: opção (a) em D1, D2, D3, D4 e D5 (DEC-020). Parte 5a publicada na 0.1.22 (`5fc8d5b`, wo0024; falta a conferência na tela). Roteiro da 0.1.18 conferido 14/14 em 2026-12-26; parte 5b escrita na 0.1.23 (wo0025), falta a conferência na tela.
> **Vale para:** listas de objetos do JSON, no modo Formulário. O CSV fica fora (ver «Fora de escopo»).
> **Referências lidas em 2026-12-25:** a Mapoteca NÃO tem vista de cards; o mais próximo é o `HoverCard.svelte` (card de 268 px: imagem, título, descrição cortada em 100 caracteres). Airtable (gallery view) e Notion (gallery view), pela documentação e pelo fórum — ver o fim.

## Problema
A tabela serve para comparar colunas; é ruim para LER um registro: com 10 campos, metade fica fora da tela e o texto longo aparece cortado. Hoje a saída é abrir os registros completos um a um.

E há um buraco antes dos cards `[medido pelo chat em 2026-12-25, Chrome, 0.1.21, 30 registros]`:

| O JSON | O que o Formulário mostra hoje |
|---|---|
| `{"pessoas": [ {…}, {…} ]}` | tabela, com filtro, ordem e grupos — certo |
| `[ {…}, {…} ]` (a lista é o arquivo inteiro) | **nenhuma tabela:** 30 blocos soltos, chamados «0», «1», «2»… No layout Tabs, seria uma aba por registro |
| `{"dados": {"pessoas": [ {…} ]}}` | só o texto «[ 30 itens ]», sem como abrir |

O segundo formato é o mais comum num «banco» exportado, e o terceiro é o de muita resposta de API. Sem resolver isto, os cards não chegariam aos arquivos que mais precisam deles.

## Como fica (esboço)

```
[ Tabela | Cards ]  Buscar…  Agrupar: (cidade ↑ ✕) +   Ordenar: (nome ↑ ✕) +   Filtrar ▾   Campos ▾     30 / 30
▾ cidade: Natal   15 linhas
┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
│ Pessoa 1          1 │ │ Pessoa 3          3 │ │ Pessoa 5          5 │
│ id        1         │ │ id        3         │ │ id        5         │
│ tags      a · b     │ │ tags      a · b     │ │ tags      a · b     │
│ bio       texto lo… │ │ bio       texto lo… │ │ bio       texto lo… │
└─────────────────────┘ └─────────────────────┘ └─────────────────────┘
▸ cidade: Recife  15 linhas
```

## Critérios de aceite (o que o dono vê)
**Parte 5a — toda lista vira grade**
- [ ] Um JSON que é uma lista de objetos abre, no Formulário, como UMA tabela com tudo o que a grade já faz: busca, ▾, ordem, grupos, totais, edição, registro completo.
- [ ] Lista dentro de um objeto da seção: **D1**.
- [ ] Editar uma célula grava no registro certo com filtro, ordem e grupo ligados (FIX-002), no formato do arquivo (recuo, fim de linha).
- [ ] Lista misturada (objetos e valores soltos) e lista vazia continuam como hoje.

**Parte 5b — cards**
- [ ] A barra da grade troca entre Tabela e Cards: **D2**. A troca não perde busca, filtros, ordem, grupos nem recolhidos: são os mesmos registros vistos de outro jeito.
- [ ] Cada registro é um card com título, o nº da linha e os campos: **D3**. Campo vazio não ocupa espaço. Texto longo corta em 2 linhas e aparece inteiro ao passar o mouse. Lista de valores aparece como «a · b · c»; objeto, como «{ 2 chaves }».
- [ ] Imagem: **D4**.
- [ ] Clique no card: **D5**.
- [ ] Os cards ocupam a largura disponível (quantos couberem por fileira) e a área rola por dentro, como a tabela.
- [ ] Com grupos, a linha de grupo atravessa a tela toda, com contagem e totais; recolher, Alt+clique, «Recolher tudo» e «Só totais» funcionam igual. O «Total geral» fica no pé.
- [ ] Sem cabeçalho de coluna nos cards, a barra ganha «Ordenar:» (pílulas, como o «Agrupar:», até 3 níveis) e «Filtrar ▾» (escolhe a coluna e abre o MESMO painel do ▾). Os chips continuam.
- [ ] Teclado: setas andam entre os cards, Enter abre o registro, Esc tira a seleção.
- [ ] Registro editado que deixa de passar no filtro continua à vista, com o ponto âmbar no card (DEC-015).
- [ ] Trocar de aba de arquivo e voltar mantém a vista e os campos escolhidos, até fechar o arquivo.
- [ ] A tabela não muda em nada: os roteiros das fases 2, 3 e 4 continuam valendo.

## Decisões do dono (a recomendação é a primeira de cada uma)

**D1 — Até onde procurar listas.**
- **Recomendado: (a) a lista na raiz e a lista dentro de um objeto da seção** (`dados.pessoas`), que aparece como tabela embaixo dos campos simples do objeto. Cobre os dois casos medidos.
- (b) Só a raiz. Menor; o caso da API continua «[ 30 itens ]».
- (c) Qualquer profundidade. Cobre tudo, mas um JSON fundo vira tabela dentro de tabela, difícil de ler; para isso existe a Árvore.

**D2 — Onde se troca, e o nome.** Já existe «Layout: **Cards** · Tabs · Painel» no Formulário, que é outra coisa: como as SEÇÕES do arquivo se arrumam.
- **Recomendado: (a) botão «Tabela | Cards» no começo da barra da grade, abrindo em Tabela, e o layout das seções passa a se chamar «Blocos».** «Cards» fica para os registros, que é o que você pediu. Custo: um nome que você já conhece muda.
- (b) O mesmo botão, sem renomear nada: dois «Cards» na mesma tela com sentidos diferentes.
- (c) Manter «Cards» no layout e chamar a vista nova de «Fichas».

**D3 — O que aparece no card.**
- **Recomendado: (a) escolha automática, com um menu «Campos ▾» para ajustar.** Título: a primeira coluna chamada `nome`, `name`, `título`, `title` ou `label`; senão, a primeira de texto; senão, a primeira. Corpo: os 6 primeiros campos. No menu, troca-se o título e marca-se o que aparece. Funciona sem configurar, e o ajuste está à mão.
- (b) Sempre todos os campos. Nada a escolher; com 20 campos, um card enche a tela, que é a reclamação comum no Airtable.
- (c) Só o automático, sem menu. Mais simples; quando o palpite errar, não há o que fazer.

**D4 — Imagem no card.**
- **Recomendado: (a) sim, mas só quando você escolher o campo de imagem no «Campos ▾»; começa em «nenhuma».** Buscar uma imagem faz o navegador chamar o site onde ela está, e esse site fica sabendo que o arquivo foi aberto. Hoje o FileView não chama ninguém ao abrir um JSON.
- (b) Automático, como no Airtable: se um campo tem endereço de imagem, ela já aparece. Mais bonito na primeira abertura; chama sites de fora sem perguntar.
- (c) Sem imagem nesta fase.

**D5 — O clique no card.**
- **Recomendado: (a) um clique abre o registro completo, e é nele que se edita** (a janela que já existe). Um gesto só, alvo grande, nada de editar sem querer. Notion e Airtable fazem assim.
- (b) Duplo clique num valor edita ali mesmo, e um ícone ⤢ abre o registro. Edita mais rápido; o clique simples não faria nada, e o alvo do ⤢ é pequeno.

## Decisões já tomadas (técnicas, do chat — o dono pode contestar)
- **É o mesmo `DataGrid`:** os cards entram como segundo desenho sobre os mesmos `items` (`{kind:'group'|'row'}`) da fase 4. Nenhum filtro, ordem ou total é escrito de novo (M8 da análise). O desenho mora num arquivo novo, `src/components/grid/CardGrid.jsx`: o `DataGrid.jsx` já passa de mil linhas.
- **Onde se guarda:** com os filtros e grupos, por arquivo aberto, em memória, até fechar (a regra da DEC-015 e da DEC-017). A análise de novembro deixou em aberto o `localStorage`; a DEC-017 já respondeu por que não.
- **Lista na raiz:** o caminho da seção é `[]`; a edição vira `[índice, coluna]` e usa o `handleUpdate` como está. Com uma seção só, a barra «Layout:» some.
- **Muitos registros:** os cards são desenhados de 200 em 200, conforme se rola. A tabela desenha tudo, mas um card tem muito mais peças que uma linha. Medido em 2026-12-26 com 10 mil registros (Chrome no contêiner): cada página nova leva de 0,1 a 0,2 s; o 200 ficou.
- **Imagem (se D4 for a ou b):** só `https:`, `http:` e `data:image/`, com `loading="lazy"` e sem enviar o endereço do FileView (`referrerpolicy="no-referrer"`). Imagem que não carrega some sem deixar buraco.
- **Definido ao escrever a 5b:** «Ordenar:» e «Filtrar ▾» só aparecem nos cards (a tabela já tem o cabeçalho); o total de um grupo vem escrito com o nome do campo («soma de pontos 260»), por não haver coluna para alinhar; «Imagem» só lista campos em que há algum endereço de imagem.
- **Largura do card:** mínimo de 240 px, sem controle de tamanho nesta fase.

## Fora de escopo
- Cards no CSV. A grade é a mesma e a porta fica aberta, mas o CSV não tem a janela de registro completo, de que a D5 depende. Registrado no IDEAS.
- Quadro tipo Kanban, arrastar cards, tamanho de card, reordenar campos no card.
- Criar, duplicar e excluir registros no JSON (J8 da análise).
- Lista a partir do terceiro nível (salvo se D1 for c).

## Melhor argumento contra
Agrupar, filtrar e o registro completo já resolvem boa parte da leitura; se os seus JSON têm 4 ou 5 campos curtos, os cards mostram menos registros por tela do que a tabela. A parte 5a vale sozinha: se depois dela a tabela bastar, a 5b pode esperar sem prejuízo.

## Passos (depois das decisões)
1. DEC-020 com as escolhas.
2. **WO da 5a** (versão própria): listas na raiz e, conforme a D1, dentro de objeto. Pequena, útil sozinha. Teste jsdom novo que falha no código de antes; roteiro curto.
3. **WO da 5b** (versão própria): cards. Teste jsdom, medição com 10 mil registros, conferência no Chrome, regressão completa da grade, roteiro do dono.
4. Antes do código: o roteiro da 0.1.18 (grupos e totais) conferido pelo dono. A 5b é construída em cima dela, e defeito de lá custaria mais caro depois.

## Fontes da pesquisa (2026-12-25)
- Airtable: `support.airtable.com/docs/getting-started-with-airtable-gallery-views` e `…/guide-to-gallery-view` (campo de capa automático, «Customize cards», texto cortado para padronizar os cards).
- Fórum do Airtable: `community.airtable.com/t5/product-ideas/gallery-feature-wishlist/m-p/62385` (pedem esconder campo vazio, largura do card, quebra de texto longo) e `…/hide-field-names-in-gallery-view/m-p/42038` (cards longos demais com poucos campos).
- Notion: `notion.com/help/galleries` (clique em qualquer ponto abre o registro; visibilidade de propriedades; agrupar).
