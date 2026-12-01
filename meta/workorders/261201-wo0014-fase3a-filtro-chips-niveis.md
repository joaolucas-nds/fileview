# WO 0014 — Fase 3a da grade: filtro por valores no ▾, chips, ordenacao em niveis, linha a vista, estado por arquivo aberto

> **Tipo:** mista — CODIGO (1 arquivo novo, 2 substituidos inteiros, 2 com edicoes ancoradas) + registro nos meta/ e no log do dia.
> **Config sugerida:** Sonnet, `/effort medium`.
> **Pre-requisito:** escrita sobre `cc597ba` («docs: log de 2026-12-01 e numeracao da WO da fase 3a»). `git status --short` ao comecar: SO esta WO (`?? meta/workorders/261201-wo0014-fase3a-filtro-chips-niveis.md`). Qualquer outra entrada = PARE e reporte.
> **Base:** spec `meta/specs/261130-grade-de-dados-fase3.md` (passo 1, 3a) e DEC-015 (D1–D4). Nenhuma decisao nova de produto: as escolhas tecnicas estao no log (Edicao 10) e no CONTEXT (Edicao 6f).
> **Arquivos que o chat gravou no disco e esta WO versiona:** nenhum alem desta WO — todo texto novo esta nos blocos abaixo.
> **Guarda (Edicao 0; diferente = PARE):** sha1 na arvore de trabalho —
> - `src/components/DataGrid.jsx` = `a81d7870f0f55068645aeb5012c9f52a8862d1a8` (369 linhas, LF)
> - `src/viewers/CsvViewer.jsx` = `ba0265adca90f08eff0cadb15cae69f4f25ea194` (144 linhas, LF)
> - `src/context/AppContext.jsx` = `9d16aa929d49a5112a2ff259c83c04abf68b50bb` (167 linhas, LF)
> - `src/viewers/JsonViewer.jsx` = `33131005d2cfbc376201cf4a642aeb32b1e1f72b` (717 linhas, CRLF)
> - `src/components/grid/filter.js` NAO existe (se existir = PARE).
> - Os 6 arquivos de registro (`meta/CONTEXT.md`, `meta/STATUS.md`, `meta/CHANGELOG.md`, `meta/ROADMAP.md`, `meta/IDEAS.md`, `logs/2026-12-01.md`) sem mudanca local: `git diff --quiet HEAD -- <os 6>` devolve 0.
> **Ancora semantica:** ancora que nao bater EXATAMENTE (1 ocorrencia) = PARE e reporte, e grave o relatorio de parada.
> **Idempotencia:** Edicoes 1–3 — arquivo ja com o sha1 de DEPOIS = PULE. Edicoes «trocar» (4a em diante): ja aplicada = o texto novo INTEIRO esta no arquivo → PULE e diga no relatorio. Nas Edicoes 5c, 6b, 6e, 6g e 7b o texto novo REESCREVE a linha-ancora (ela nao fica dentro dele): ali, ja aplicada = texto novo presente E ancora ausente. Nas demais a ancora fica DENTRO do texto novo.
> **Ancoras lidas em:** recortadas por script, neste turno, de um clone de `cc597ba` (mesmo commit do disco; a ponte com o PC caiu no meio do turno — ver o log): `src/context/AppContext.jsx` (4a–4c), `src/viewers/JsonViewer.jsx` (5a–5c), `meta/CONTEXT.md` (6a–6h), `meta/STATUS.md` (7a–7c), `meta/CHANGELOG.md` (8), `meta/ROADMAP.md` (9), `logs/2026-12-01.md` (10), `meta/IDEAS.md` (11). O trecho literal de cada uma e o bloco **Ancora**. Simulado a partir do TEXTO desta WO: cada ancora = 1 ocorrencia.
> **Fim de linha:** tudo LF, **menos `src/viewers/JsonViewer.jsx`, que e CRLF na arvore**: nas Edicoes 5a–5c, procure a ancora e grave o texto novo com `\r\n` (ex.: python lendo e gravando com `newline=''`, trocando `\n` por `\r\n` na ancora e no texto novo). Gravado em LF, o `git diff` mostra o arquivo todo e o sha1 de DEPOIS nao bate.
> **sha1 de DEPOIS (diferente = VERMELHO):**
> - `src/components/grid/filter.js` = `c4d29cbbcc9e707cfca8c47235c52caa9d929436` (92 linhas, LF)
> - `src/components/DataGrid.jsx` = `f4649df26b8760d1251f0cca11f4519edb8926bd` (716 linhas, LF)
> - `src/viewers/CsvViewer.jsx` = `6254173ff3a66480f38ef5961aeaefa7536f6f69` (151 linhas, LF)
> - `src/context/AppContext.jsx` = `724d05d22e91680ed32e49f78a1b215ab42ecb9c` (181 linhas, LF)
> - `src/viewers/JsonViewer.jsx` = `6fcbc1c63f7b5559bf59367ddf52b4c074e1a716` (722 linhas, CRLF)
> **Validacao ja feita pelo chat (nao substitui o build):** os arquivos desta WO, aplicados por simulacao a partir do texto dela, rodaram em jsdom 24 com React 18.3.1, `@tanstack/react-table` 8.21.3, `lucide-react` 0.462.0 e papaparse 5.4.1, com o `AppContext` real. CSV 65/65 (filtro por valores e contagem, tres estados, lista congelada, chips, Limpar filtros, niveis ▲¹ ▲² e o limite de 3, linha a vista com o ponto, «+ Linha» com busca e filtro, estado por arquivo e esquecido ao fechar, Alt+↓/Esc, Ctrl+Z nao engolido, regressao da fase 2: indice original sob ordem, Tab/Enter na ordem visivel, larguras fixas, lixeira + Desfazer, Delete, LF e CRLF preservados, busca e lista sem acento, «(vazio)»). JSON 23/23 (busca e contagem na barra da grade, filtro de boolean, busca E filtro, «(vazio)» do null, tipo recusa «abc» e aceita 2.5, recuo de 4 espacos, linha a vista, registro pelo nº e por Shift+Enter, niveis, estado ao trocar de aba e de layout, Field do card). 3 mil linhas 6/6 (200 valores + «refine a busca»). CSV e JSON FALHAM contra o codigo de antes (prova de vida). Motor com 50 mil linhas, sem DOM: faceta do `id` 92 ms, filtro 25 ms, busca + filtro 149 ms.
> **Proximo comando:** nenhum — a conferencia na tela e do dono, pelo roteiro entregue no chat no mesmo turno.

> **Canal dos meta neste ciclo = CODE.** Esta WO E o registro: aplique as Edicoes 6–11 (texto do chat, o Code so posiciona) e nao espere doc do chat.

---

## 1. Por que

Fase 3a da DEC-013, decidida na DEC-015: filtro por valores no ▾ de cada cabecalho (contagem com os filtros das OUTRAS colunas, tres estados, busca sem acento, ate 200 valores), chips com «Limpar filtros», ordenacao em niveis (Shift+clique, ate 3), Alt+↓; a linha editada fica a vista ate o filtro mudar (D2) — por isso o «+ Linha» deixa de limpar a busca —; filtros, busca e ordem guardados por arquivo aberto no `AppContext` (D3); o JSON ganha busca na tabela.

Um motor de filtro so (`src/components/grid/filter.js`), sobre o texto da celula — CSV e JSON filtram igual (M8 da analise 261117). A 3b (padroes e faixas) entra nesse mesmo arquivo.

---

## Edicao 0 — conferir a guarda

````
git status --short
sha1sum src/components/DataGrid.jsx src/viewers/CsvViewer.jsx src/context/AppContext.jsx src/viewers/JsonViewer.jsx
ls src/components/grid
git diff --quiet HEAD -- meta/CONTEXT.md meta/STATUS.md meta/CHANGELOG.md meta/ROADMAP.md meta/IDEAS.md logs/2026-12-01.md; echo $?
````

Esperado: so esta WO no `git status`; os 4 sha1 do cabecalho; `ls` acusando que a pasta nao existe; `0` no fim.


## Edicao 1 — `src/components/grid/filter.js` · motor unico de filtro (arquivo NOVO)

**Criar arquivo novo** (92 linhas, LF; a pasta `src/components/grid/` nasce com ele). Se ja existir: compare o sha1 com o de DEPOIS — igual, PULE; diferente, PARE.

````
/**
 * Motor de filtro UNICO da grade (DEC-015; spec 261130, fase 3). Toda condicao
 * trabalha sobre o TEXTO da celula (o `toText` da grade), entao o CSV e o JSON
 * filtram igual. Fase 3a: a condicao `set` (incluir/excluir valores). A 3b
 * acrescenta `pattern` e `range` AQUI — nunca um segundo motor em outro lugar
 * (analise 261117, M8: motores paralelos divergem).
 *
 * Condicao `set`: { type: 'set', include: string[], exclude: string[] }.
 * Entre colunas vale E; dentro da coluna, com algum valor incluido so passam
 * os incluidos (OU entre eles), e o excluido sai sempre.
 */

/** Texto sem acento e em minusculas: «São Paulo» e «sao paulo» comparam iguais. */
export function fold(s) {
  return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** A condicao filtra alguma coisa? Condicao inativa sai da lista de filtros. */
export function isActive(cond) {
  if (!cond) return false
  if (cond.type === 'set') return cond.include.length > 0 || cond.exclude.length > 0
  return false
}

// Os conjuntos de cada condicao sao montados uma vez: a mesma condicao e
// consultada linha a linha (50 mil vezes no teste-50k).
const setCache = new WeakMap()
function setsOf(cond) {
  let s = setCache.get(cond)
  if (!s) {
    s = { inc: new Set(cond.include), exc: new Set(cond.exclude) }
    setCache.set(cond, s)
  }
  return s
}

/** O texto da celula passa na condicao? Condicao ausente ou vazia deixa passar. */
export function passes(cond, text) {
  if (!isActive(cond)) return true
  if (cond.type === 'set') {
    const { inc, exc } = setsOf(cond)
    if (exc.has(text)) return false
    return inc.size === 0 || inc.has(text)
  }
  return true
}

/** Estado de um valor na condicao: 'include', 'exclude' ou 'neutral'. */
export function stateOf(cond, value) {
  if (!cond || cond.type !== 'set') return 'neutral'
  if (setsOf(cond).inc.has(value)) return 'include'
  if (setsOf(cond).exc.has(value)) return 'exclude'
  return 'neutral'
}

/** Poe os valores no estado pedido e devolve uma condicao NOVA (nunca muda a recebida). */
export function setState(cond, values, state) {
  const base = cond && cond.type === 'set' ? cond : { type: 'set', include: [], exclude: [] }
  const vs = new Set(values)
  const include = base.include.filter(v => !vs.has(v))
  const exclude = base.exclude.filter(v => !vs.has(v))
  if (state === 'include') include.push(...values)
  if (state === 'exclude') exclude.push(...values)
  return { type: 'set', include, exclude }
}

const CYCLE = ['neutral', 'include', 'exclude']

/**
 * Proximo estado de um valor: o clique anda para frente (neutro → inclui →
 * exclui → neutro, dir = 1); o botao direito anda para tras (dir = -1).
 */
export function cycle(cond, value, dir = 1) {
  const i = CYCLE.indexOf(stateOf(cond, value))
  return setState(cond, [value], CYCLE[(i + dir + CYCLE.length) % CYCLE.length])
}

/** Rotulo de um valor na lista e nos chips: o vazio aparece como «(vazio)». */
export function valueLabel(v) {
  return v === '' ? '(vazio)' : v
}

/**
 * Ordem de dois textos de celula: os dois numericos → por numero; senao, por
 * texto. Celula vazia NAO vale 0 (antes `Number('')` misturava vazio aos
 * numeros — analise 261117, U12). Usada na ordenacao da grade e na lista do filtro.
 */
export function compareText(a, b) {
  const an = a.trim() === '' ? NaN : Number(a), bn = b.trim() === '' ? NaN : Number(b)
  if (!isNaN(an) && !isNaN(bn)) return an - bn
  return a.localeCompare(b)
}
````

## Edicao 2 — `src/components/DataGrid.jsx` · substituir o arquivo INTEIRO

**Substituir todo o conteudo por** (716 linhas, LF):

````
import { useState, useMemo, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  useReactTable, getCoreRowModel, getSortedRowModel, getFilteredRowModel,
  getFacetedRowModel, getFacetedUniqueValues,
} from '@tanstack/react-table'
import { Trash2, Maximize2 } from 'lucide-react'
import { fold, passes, isActive, cycle, setState, stateOf, valueLabel, compareText } from './grid/filter'

/**
 * Grade de dados compartilhada (DEC-013; spec 261123, fase 2b). Usada pelo CSV
 * e pelo ArrayTable do JSON (fase 2c). A logica de ordenar e filtrar vem do
 * TanStack Table v8 (headless); o visual e o teclado sao nossos. Fase 3a
 * (spec 261130, DEC-015): filtro por valores no ▾ do cabecalho, chips, busca
 * sem acento, ordenacao em niveis (Shift+clique) e linha editada «a vista».
 *
 * Identidade da linha = indice dela em `rows` (o dado ORIGINAL, na ordem do
 * arquivo). Toda edicao e devolvida por esse indice, nunca pela posicao
 * visivel — a regra do FIX-002 vale com filtro e ordenacao ativos.
 *
 * @param {string[]} columns       nomes das colunas, na ordem do arquivo
 * @param {object[]} rows          um objeto por registro (chave = coluna)
 * @param {string}   [search]      busca em todas as colunas, sem acento e sem caixa.
 *        Passada = controlada por quem usa a grade (o CSV tem a caixa na barra
 *        dele, e `onSearchChange` limpa pelo chip); omitida = a grade mostra a
 *        propria caixa de busca e a contagem na barra dela (o JSON)
 * @param {(text:string) => void} [onSearchChange]
 * @param {(rowIdx:number, col:string, text:string) => (void|{ok:false, error:string})} onCommit
 *        devolvendo { ok: false, error } a grade NAO fecha o campo: borda vermelha
 *        e o motivo no title (validacao de tipo do JSON, FIX-004)
 * @param {(value:any) => string} [toText]  texto da celula para medir, filtrar,
 *        ordenar e abrir a edicao; padrao: o valor como texto, vazio para null
 * @param {(value:any) => any} [renderCell]  como desenhar o valor (padrao: o texto)
 * @param {(value:any) => boolean} [canEditCell]  sem ela, toda celula e editavel
 * @param {(rowIdx:number) => void} [onOpenRow]  com ela, o numero da linha abre o
 *        registro completo (clique ou Shift+Enter)
 * @param {string} [maxHeight]  altura maxima (a grade rola por dentro)
 * @param {(rowIdx:number) => void} [onDeleteRow]   sem ela, nao ha coluna da lixeira
 * @param {{rowIdx:number, col:string, nonce:number}} [editRequest]  abre a edicao de fora (ex.: «+ Linha»)
 * @param {(visible:number) => void} [onVisibleCountChange]
 * @param {{sorting?:object[], columnFilters?:object[], search?:string}} [initialState]
 *        estado guardado do arquivo aberto (D3); lido so na montagem
 * @param {(state:object) => void} [onStateChange]  recebe ordem e filtros (e a
 *        busca, quando ela e da grade) a cada mudanca, para guardar fora (D3)
 */
export default function DataGrid({
  columns, rows, search: searchProp, onSearchChange, onCommit, onDeleteRow, editRequest, onVisibleCountChange,
  toText = defaultText, renderCell, canEditCell, onOpenRow, maxHeight, initialState, onStateChange,
}) {
  // Ordem e filtros comecam do estado guardado do arquivo (D3): o ViewerRouter
  // remonta a grade a cada aba (FIX-003), entao o estado vive fora dela.
  // Coluna que nao existe mais no arquivo e descartada.
  const [sorting, setSorting] = useState(() => keepKnown(initialState?.sorting, columns))
  const [columnFilters, setColumnFilters] = useState(() => keepKnown(initialState?.columnFilters, columns))
  const searchControlled = searchProp !== undefined
  const [ownSearch, setOwnSearch] = useState(() => initialState?.search ?? '')
  const search = searchControlled ? searchProp : ownSearch
  const setSearch = searchControlled ? (v => onSearchChange?.(v)) : setOwnSearch

  // Selecao e edicao guardam a IDENTIDADE da celula (indice original + coluna),
  // nao a posicao: ordenar ou filtrar nao troca a celula selecionada.
  const [selected, setSelected] = useState(null) // { rowId, col }
  const [editing, setEditing] = useState(null)   // { rowId, col }
  const [editVal, setEditVal] = useState('')
  const [editErr, setEditErr] = useState(null) // motivo recusado pelo onCommit
  const [filterCol, setFilterCol] = useState(null) // coluna com o filtro aberto
  const wrapRef = useRef(null)
  const thRefs = useRef({})

  // Linhas «a vista» (D2): editada ou criada pelo «+ Linha» fica na tela mesmo
  // sem passar no filtro, ate o filtro ou a busca mudar. Passam em TODOS os
  // filtros (de coluna e busca); o nº da linha ganha um ponto de aviso.
  const [pins, setPins] = useState(NO_PINS)
  const pinsRef = useRef(pins)
  pinsRef.current = pins
  const pin = (rowId) => setPins(p => (p.has(rowId) ? p : new Set(p).add(rowId)))

  // Largura de cada coluna medida UMA vez, na abertura (cabecalho + ate 200
  // linhas), com piso e teto; depois fica fixa: editar, filtrar e ordenar nao
  // mexem na geometria (spec 261123 — a causa do FIX-005 era a largura seguir
  // o conteudo). O ViewerRouter remonta a grade a cada arquivo (FIX-003).
  const widthKey = columns.join('\u0000')
  const widths = useMemo(() => {
    const sample = rows.slice(0, 200)
    return columns.map(c => {
      const longest = Math.max(String(c).length, ...sample.map(r => toText(r[c]).length))
      return Math.max(64, Math.min(320, Math.round(longest * 7.4 + 28)))
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widthKey])

  // O filtro de coluna e a busca usam o motor unico (grid/filter.js) sobre o
  // texto da celula; linha «a vista» passa em todos.
  const columnDefs = useMemo(() => columns.map(c => ({
    id: c,
    accessorFn: row => toText(row[c]),
    header: c,
    sortingFn: (a, b, id) => compareText(a.getValue(id), b.getValue(id)),
    filterFn: (row, id, cond) => pinsRef.current.has(row.id) || passes(cond, row.getValue(id)),
  })), [widthKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // A busca vai ao TanStack como objeto (sempre «ligado»): leva a consulta ja
  // sem acento e as linhas a vista — trocar qualquer um refaz o filtro.
  const globalFilter = useMemo(() => ({ q: fold(search), pins }), [search, pins])

  const table = useReactTable({
    data: rows,
    columns: columnDefs,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getRowId: (_row, index) => String(index),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    // Facetas: valores e contagem de uma coluna com os filtros das OUTRAS
    // colunas. Calculadas so quando o ▾ abre (o painel pede).
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    // Clique simples: crescente → decrescente → sem ordem (analise 261117, U4),
    // tratado em onHeaderClick; Shift+clique soma nivel (ate 3).
    enableSortingRemoval: true,
    sortDescFirst: false,
    enableMultiSort: true,
    isMultiSortEvent: e => e.shiftKey,
    maxMultiSortColCount: MAX_SORT_LEVELS,
    globalFilterFn: (row, colId, gf) => gf.pins.has(row.id) || !gf.q || fold(row.getValue(colId)).includes(gf.q),
    getColumnCanGlobalFilter: () => true,
  })

  const visible = table.getRowModel().rows
  const visibleIds = visible.map(r => r.id)
  const activeFilters = columnFilters.filter(f => isActive(f.value))

  useEffect(() => { onVisibleCountChange?.(visible.length) }, [visible.length, onVisibleCountChange])

  // Guarda ordem, filtros (e a busca, quando e da grade) do arquivo aberto (D3)
  useEffect(() => {
    onStateChange?.(searchControlled ? { sorting, columnFilters } : { sorting, columnFilters, search: ownSearch })
  }, [sorting, columnFilters, ownSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  // Filtro ou busca mudou → as linhas a vista saem (D2). Linha a mais ou a
  // menos (excluir, desfazer) tambem: a identidade e o indice, que mudou.
  // Fica ANTES do efeito do editRequest: o «+ Linha» muda o tamanho e pede a
  // edicao no mesmo render, e a linha nova precisa terminar a vista.
  const filterSig = JSON.stringify(columnFilters) + '\u0000' + search
  useEffect(() => { setPins(NO_PINS) }, [filterSig, rows.length])

  // Pedido de edicao vindo de fora (ex.: «+ Linha» abre a 1a celula da linha
  // nova). A linha fica a vista mesmo com filtro ou busca ligados (D2).
  useEffect(() => {
    if (!editRequest) return
    const cell = { rowId: String(editRequest.rowIdx), col: editRequest.col }
    pin(cell.rowId)
    setSelected(cell)
    setEditing(cell)
    setEditVal('')
    setEditErr(null)
  }, [editRequest?.nonce]) // eslint-disable-line react-hooks/exhaustive-deps

  // A celula selecionada fica sempre a vista (setas levam para fora da tela)
  useEffect(() => {
    if (!selected || !wrapRef.current) return
    const el = wrapRef.current.querySelector(`[data-cell="${cssEscape(selected.rowId + '|' + selected.col)}"]`)
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [selected])

  const rawOf = (rowId, col) => rows[Number(rowId)]?.[col]
  const valueOf = (rowId, col) => toText(rawOf(rowId, col))
  const editable = (cell) => !canEditCell || canEditCell(rawOf(cell.rowId, cell.col))
  const focusGrid = () => wrapRef.current?.focus({ preventScroll: true })

  // A linha passaria nos filtros sem estar a vista? (decide o ponto de aviso)
  const passesFilters = (row) =>
    activeFilters.every(f => passes(f.value, toText(row[f.id]))) &&
    (!globalFilter.q || columns.some(c => fold(toText(row[c])).includes(globalFilter.q)))

  const startEdit = (cell, initial) => {
    setSelected(cell)
    if (!editable(cell)) return
    setEditing(cell)
    setEditVal(initial ?? valueOf(cell.rowId, cell.col))
    setEditErr(null)
  }

  // Grava so se mudou (evita passo vazio na pilha de desfazer). Devolve false
  // quando o onCommit recusou o valor: quem chamou deixa o campo aberto.
  // Gravou → a linha fica a vista, mesmo que deixe de passar no filtro (D2).
  const commit = (cell, value) => {
    if (value === valueOf(cell.rowId, cell.col)) return true
    const r = onCommit(Number(cell.rowId), cell.col, value)
    if (r && r.ok === false) { setEditErr(r.error || 'Valor inválido'); return false }
    setEditErr(null)
    pin(cell.rowId)
    return true
  }

  // Vizinha na ordem VISIVEL. Passando da borda da coluna, vai para a linha
  // seguinte/anterior; passando da borda da tabela, devolve null.
  const neighbor = (cell, dRow, dCol, wrap) => {
    let r = visibleIds.indexOf(cell.rowId)
    let c = columns.indexOf(cell.col)
    if (r === -1 || c === -1) return null
    c += dCol
    if (wrap) {
      if (c >= columns.length) { c = 0; r += 1 }
      else if (c < 0) { c = columns.length - 1; r -= 1 }
    } else {
      c = Math.max(0, Math.min(columns.length - 1, c))
    }
    r += dRow
    if (r < 0 || r >= visibleIds.length) return null
    return { rowId: visibleIds[r], col: columns[c] }
  }

  // Teclado com a grade em foco (nenhum campo aberto). Ctrl+Z/Ctrl+Y nao sao
  // tratados aqui: seguem para o desfazer do arquivo (spec 261123, fase 2a).
  const onGridKeyDown = (e) => {
    if (editing || !columns.length) return
    // Alt+↓ abre o filtro da coluna da celula selecionada (fase 3a)
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key === 'ArrowDown') {
      if (selected) { e.preventDefault(); openFilter(selected.col) }
      return
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (!selected) {
      if (visibleIds.length && ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.key)) {
        e.preventDefault(); setSelected({ rowId: visibleIds[0], col: columns[0] })
      }
      return
    }
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
    if (moves[e.key]) {
      e.preventDefault()
      const next = neighbor(selected, moves[e.key][0], moves[e.key][1], false)
      if (next) setSelected(next)
      return
    }
    if (e.key === 'Enter' && e.shiftKey && onOpenRow) { e.preventDefault(); onOpenRow(Number(selected.rowId)); return }
    if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); startEdit(selected); return }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      // Limpar um valor que o tipo nao aceita vazio (numero, true/false) abre o
      // campo vazio com o motivo, em vez de falhar calado
      e.preventDefault()
      if (!editable(selected)) return
      if (!commit(selected, '')) { setEditing(selected); setEditVal('') }
      return
    }
    if (e.key === 'Escape') { e.preventDefault(); setSelected(null); return }
    if (e.key === 'Tab') {
      const next = neighbor(selected, 0, e.shiftKey ? -1 : 1, true)
      if (next) { e.preventDefault(); setSelected(next) }
      return
    }
    // Tecla imprimivel: comeca a editar SUBSTITUINDO o valor, como numa planilha
    if (e.key.length === 1) { e.preventDefault(); startEdit(selected, e.key) }
  }

  // Teclado dentro do campo de edicao
  const onEditKeyDown = (e) => {
    if (e.key === 'Enter') {
      // Enter confirma e desce uma linha (planilha); na ultima, fica onde esta
      e.preventDefault()
      if (!commit(editing, editVal)) return
      const down = neighbor(editing, 1, 0, false)
      setSelected(down || editing)
      setEditing(null)
      focusGrid()
    } else if (e.key === 'Tab') {
      // Tab confirma e abre a proxima celula na ordem visivel; na borda, fecha
      e.preventDefault()
      if (!commit(editing, editVal)) return
      const next = neighbor(editing, 0, e.shiftKey ? -1 : 1, true)
      if (next && editable(next)) startEdit(next)
      else if (next) { setEditing(null); setSelected(next); focusGrid() }
      else { setEditing(null); focusGrid() }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setEditing(null)
      setEditErr(null)
      focusGrid()
    }
  }

  // Sair do campo clicando fora confirma (padrao de edicao em celula). Valor
  // recusado: o campo fica aberto, com a borda vermelha (FIX-004).
  const onEditBlur = () => {
    if (!editing) return
    if (commit(editing, editVal)) setEditing(null)
  }

  const cancelEdit = () => { setEditing(null); setEditErr(null); focusGrid() }

  // Clique no nome da coluna: so ela, crescente → decrescente → sem ordem.
  // Shift+clique: soma a coluna como proximo nivel (ate 3), inverte ou tira
  // (o TanStack faz a conta do nivel). Um 4o nivel e ignorado — o TanStack
  // descartaria o 1o, que e justamente o principal.
  const onHeaderClick = (column, e) => {
    if (e.shiftKey) {
      if (!column.getIsSorted() && sorting.length >= MAX_SORT_LEVELS) return
      column.toggleSorting(undefined, true)
      return
    }
    const only = sorting.length === 1 && sorting[0].id === column.id
    if (!only) setSorting([{ id: column.id, desc: false }])
    else if (!sorting[0].desc) setSorting([{ id: column.id, desc: true }])
    else setSorting([])
  }

  // Filtro de uma coluna: condicao vazia tira a coluna da lista (e o chip)
  const setColumnFilter = (col, cond) => setColumnFilters(prev => {
    const i = prev.findIndex(f => f.id === col)
    if (!isActive(cond)) return prev.filter(f => f.id !== col)
    if (i === -1) return [...prev, { id: col, value: cond }]
    const next = [...prev]
    next[i] = { id: col, value: cond }
    return next
  })
  const condOf = (col) => columnFilters.find(f => f.id === col)?.value
  const openFilter = (col) => {
    thRefs.current[col]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    setFilterCol(col)
  }
  // Esc devolve o foco a grade (e a celula selecionada); clique fora, nao —
  // o foco vai para onde se clicou.
  const closeFilter = (backToGrid) => { setFilterCol(null); if (backToGrid) focusGrid() }
  const clearAll = () => { setColumnFilters([]); if (search) setSearch('') }

  // Coluna do numero mais larga quando ele tambem e o botao do registro
  const numWidth = onOpenRow ? 60 : 44
  const totalWidth = numWidth + widths.reduce((a, b) => a + b, 0) + (onDeleteRow ? 36 : 0)
  // Barra da grade: sempre no JSON (tem a busca); no CSV so com filtro ligado
  const hasAny = activeFilters.length > 0 || search !== ''
  const showBar = !searchControlled || hasAny
  const multiSort = sorting.length > 1

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {showBar && (
        <div data-grid-bar style={{
          display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px',
          padding: '6px 10px', borderBottom: '1px solid var(--border)',
          background: 'var(--surface)', flexShrink: 0, fontSize: '12px',
        }}>
          {!searchControlled && (
            <input
              value={ownSearch}
              onChange={e => setOwnSearch(e.target.value)}
              placeholder="Buscar nesta tabela…"
              aria-label="Buscar nesta tabela"
              style={{
                padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
                fontSize: '12px', background: 'var(--bg)', color: 'var(--text)', outline: 'none', width: '180px',
              }}
            />
          )}
          {searchControlled && search !== '' && (
            <Chip label={`busca: «${search}»`} onRemove={() => setSearch('')} />
          )}
          {activeFilters.map(f => (
            <Chip key={f.id} label={`${f.id}: ${describeCond(f.value)}`}
              onOpen={() => openFilter(f.id)} onRemove={() => setColumnFilter(f.id, null)} />
          ))}
          {hasAny && (
            <button onClick={clearAll} style={barBtn}>Limpar filtros</button>
          )}
          {!searchControlled && (
            <span style={{ marginLeft: 'auto', color: 'var(--text-faint)' }}>
              {visible.length} / {rows.length} linhas
            </span>
          )}
        </div>
      )}

      <div ref={wrapRef} tabIndex={0} onKeyDown={onGridKeyDown}
        style={{ flex: '1 1 auto', minHeight: 0, overflow: 'auto', outline: 'none', maxHeight }}>
        <table style={{ borderCollapse: 'collapse', tableLayout: 'fixed', width: `${totalWidth}px`, minWidth: '100%', fontSize: '13px' }}>
          <colgroup>
            <col style={{ width: `${numWidth}px` }} />
            {widths.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}
            {onDeleteRow && <col style={{ width: '36px' }} />}
          </colgroup>
          <thead>
            <tr style={{ position: 'sticky', top: 0, zIndex: 4 }}>
              <th style={{ ...thStyle, color: 'var(--text-faint)' }}>#</th>
              {table.getHeaderGroups()[0].headers.map(h => {
                const dir = h.column.getIsSorted()
                const level = h.column.getSortIndex()
                const filtered = isActive(condOf(h.id))
                return (
                  <th key={h.id} ref={el => { thRefs.current[h.id] = el }}
                    onClick={e => onHeaderClick(h.column, e)}
                    title={`${h.id} — clique ordena · Shift+clique soma nível`}
                    style={{ ...thStyle, cursor: 'pointer', userSelect: 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', overflow: 'hidden' }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', flex: 1, minWidth: 0 }}>{h.id}</span>
                      {dir && (
                        <span data-sort={dir} style={{ fontSize: '10px', color: 'var(--accent)', flexShrink: 0 }}>
                          {dir === 'asc' ? '▲' : '▼'}{multiSort ? SUPERSCRIPT[level] : ''}
                        </span>
                      )}
                      {/* ▾ abre o filtro da coluna; destacado quando ha filtro ligado */}
                      <button data-filter-btn={h.id}
                        onClick={e => { e.stopPropagation(); if (filterCol === h.id) closeFilter(false); else openFilter(h.id) }}
                        title={filtered ? 'Filtro ligado — abrir (Alt+↓)' : 'Filtrar por valores (Alt+↓)'}
                        aria-label={`Filtrar a coluna ${h.id}`}
                        aria-pressed={filtered}
                        style={{
                          flexShrink: 0, border: 'none', background: filtered ? 'var(--accent-light)' : 'transparent',
                          color: filtered ? 'var(--accent)' : 'var(--text-faint)', cursor: 'pointer',
                          fontSize: '11px', lineHeight: 1, padding: '2px 3px', borderRadius: '3px',
                        }}>▾</button>
                    </div>
                  </th>
                )
              })}
              {onDeleteRow && <th style={thStyle} />}
            </tr>
          </thead>
          <tbody>
            {visible.map(row => {
              // Linha a vista que nao passaria nos filtros: ponto de aviso (D2)
              const pinnedOut = pins.has(row.id) && !passesFilters(row.original)
              return (
                <tr key={row.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ ...tdStyle, position: 'relative', color: 'var(--text-faint)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                    {pinnedOut && (
                      <span data-pinned
                        title="Esta linha não passa nos filtros: fica à vista porque foi editada, até um filtro ou a busca mudar"
                        style={{
                          position: 'absolute', left: '3px', top: '50%', marginTop: '-3px',
                          width: '6px', height: '6px', borderRadius: '50%', background: 'var(--amber)',
                        }} />
                    )}
                    {onOpenRow ? (
                      <button onClick={() => onOpenRow(Number(row.id))}
                        title="Abrir o registro completo (Shift+Enter)" aria-label="Abrir registro"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', border: 'none', background: 'transparent', padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}
                        onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent)' }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'inherit' }}
                      >{Number(row.id) + 1}<Maximize2 size={10} /></button>
                    ) : Number(row.id) + 1}
                  </td>
                  {columns.map(col => {
                    const isSel = selected?.rowId === row.id && selected?.col === col
                    const isEditing = editing?.rowId === row.id && editing?.col === col
                    const raw = row.original[col]
                    const text = toText(raw)
                    return (
                      <td key={col} data-cell={row.id + '|' + col}
                        onMouseDown={() => { if (!isEditing) setSelected({ rowId: row.id, col }) }}
                        onDoubleClick={() => startEdit({ rowId: row.id, col })}
                        title={isEditing ? undefined : text}
                        style={{
                          ...tdStyle, position: 'relative',
                          cursor: canEditCell && !canEditCell(raw) ? 'default' : 'cell',
                          boxShadow: isSel && !isEditing ? 'inset 0 0 0 2px var(--accent)' : 'none',
                        }}>
                        {/* O texto fica no lugar (invisivel na edicao); o campo vai POR CIMA
                            da celula e o ✕ fica fora, a direita (FIX-005). */}
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', visibility: isEditing ? 'hidden' : 'visible' }}>
                          {renderCell ? renderCell(raw) : (text || '\u00a0')}
                        </span>
                        {isEditing && (
                          <>
                            <input
                              autoFocus
                              value={editVal}
                              onChange={e => setEditVal(e.target.value)}
                              onBlur={onEditBlur}
                              onKeyDown={onEditKeyDown}
                              title={editErr || undefined}
                              aria-invalid={editErr ? true : undefined}
                              style={{
                                position: 'absolute', inset: 0, width: '100%', height: '100%',
                                boxSizing: 'border-box', zIndex: 2,
                                border: `1px solid ${editErr ? 'var(--red)' : 'var(--accent)'}`, borderRadius: '3px',
                                padding: '0 11px', background: 'var(--accent-light)',
                                fontSize: '13px', fontFamily: 'var(--font-ui)',
                                outline: 'none', color: 'var(--text)',
                              }}
                            />
                            {/* onMouseDown+preventDefault dispara antes do onBlur do campo */}
                            <button
                              onMouseDown={e => { e.preventDefault(); cancelEdit() }}
                              title="Cancelar (Esc)"
                              style={{
                                position: 'absolute', left: '100%', top: '50%',
                                transform: 'translate(4px, -50%)', zIndex: 3,
                                fontSize: '11px', lineHeight: 1, padding: '3px 6px', borderRadius: '3px',
                                border: '1px solid var(--border)', color: 'var(--text-muted)',
                                background: 'var(--surface)', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
                              }}
                            >✕</button>
                          </>
                        )}
                      </td>
                    )
                  })}
                  {onDeleteRow && (
                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                      <button
                        onClick={() => onDeleteRow(Number(row.id))}
                        title="Excluir linha (dá para desfazer na barra de cima ou com Ctrl+Z)"
                        aria-label="Excluir linha"
                        style={{ fontSize: '11px', color: 'var(--text-faint)', padding: '2px 5px', borderRadius: '3px', cursor: 'pointer', border: 'none', background: 'transparent' }}
                        onMouseEnter={e => { e.currentTarget.style.color = 'var(--red)'; e.currentTarget.style.background = 'var(--red-light)' }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-faint)'; e.currentTarget.style.background = 'transparent' }}
                      ><Trash2 size={13} /></button>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* O painel do filtro fica FORA da area que rola (nao recebe o teclado da
          grade) e e desenhado no body, em posicao fixa: nao mexe na geometria
          da tabela (FIX-005). */}
      {filterCol && table.getColumn(filterCol) && (
        <ColumnFilterPopover
          key={filterCol}
          column={table.getColumn(filterCol)}
          anchor={thRefs.current[filterCol]}
          cond={condOf(filterCol)}
          onChange={cond => setColumnFilter(filterCol, cond)}
          onClose={closeFilter}
        />
      )}
    </div>
  )
}

/**
 * Painel do filtro de uma coluna (fase 3a): os valores da coluna com a
 * contagem de linhas que aparecem com os filtros das OUTRAS colunas, uma busca
 * sem acento e tres estados por valor. Aplica na hora (cada clique ja muda a
 * grade atras). A lista e CONGELADA na abertura — valores e ordem —, para nada
 * pular de lugar enquanto se clica.
 */
function ColumnFilterPopover({ column, anchor, cond, onChange, onClose }) {
  const boxRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const [query, setQuery] = useState('')
  const counts = column.getFacetedUniqueValues()
  // Lista: os valores que aparecem com os filtros das outras colunas (o TanStack
  // ja deixa de fora o filtro desta), mais os que a condicao desta coluna cita.
  const [values] = useState(() => {
    const set = new Set(counts.keys())
    for (const v of cond?.include || []) set.add(v)
    for (const v of cond?.exclude || []) set.add(v)
    return [...set].sort(compareText)
  })
  const [pos] = useState(() => placePopover(anchor))
  const fq = fold(query)
  const matched = useMemo(() => (fq ? values.filter(v => fold(v).includes(fq)) : values), [values, fq])
  const shown = matched.length > MAX_LIST ? matched.slice(0, MAX_LIST) : matched

  // Clique fora fecha (o ▾ da propria coluna alterna sozinho)
  useEffect(() => {
    const onDown = (e) => {
      if (boxRef.current?.contains(e.target)) return
      if (e.target?.closest?.('[data-filter-btn]')) return
      closeRef.current(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeRef.current(true) }
  }

  const mark = { include: '+', exclude: '−', neutral: '' }
  const markColor = { include: 'var(--green)', exclude: 'var(--red)', neutral: 'var(--text-faint)' }

  return createPortal(
    <div ref={boxRef} data-grid-popover role="dialog" aria-label={`Filtro da coluna ${column.id}`} onKeyDown={onKeyDown}
      style={{
        position: 'fixed', left: pos.left, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight,
        width: `${POPOVER_WIDTH}px`, zIndex: 1100, display: 'flex', flexDirection: 'column',
        background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
        boxShadow: '0 6px 24px rgba(0,0,0,0.18)', fontSize: '12px', color: 'var(--text)',
      }}>
      <div style={{ padding: '8px 10px 6px', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{column.id}</span>
        <input autoFocus value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Buscar valor (sem acento)…" aria-label="Buscar valor"
          style={{
            padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
            fontSize: '12px', background: 'var(--bg)', color: 'var(--text)', outline: 'none',
          }} />
      </div>
      <div data-filter-list style={{ overflowY: 'auto', flex: 1, minHeight: 0, padding: '4px 0' }}>
        {shown.map(v => {
          const st = stateOf(cond, v)
          return (
            <button key={v} data-value={v} data-state={st}
              onClick={() => onChange(cycle(cond, v, 1))}
              onContextMenu={e => { e.preventDefault(); onChange(cycle(cond, v, -1)) }}
              title="Clique: inclui → exclui → neutro · botão direito: ao contrário"
              style={{
                display: 'flex', alignItems: 'center', gap: '6px', width: '100%', textAlign: 'left',
                padding: '3px 10px', border: 'none', cursor: 'pointer', font: 'inherit', color: 'inherit',
                background: st === 'include' ? 'var(--green-light)' : st === 'exclude' ? 'var(--red-light)' : 'transparent',
              }}>
              <span style={{ width: '10px', flexShrink: 0, fontWeight: 600, color: markColor[st] }}>{mark[st]}</span>
              <span style={{
                flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                fontStyle: v === '' ? 'italic' : 'normal', textDecoration: st === 'exclude' ? 'line-through' : 'none',
              }}>{valueLabel(v)}</span>
              <span style={{ flexShrink: 0, color: 'var(--text-faint)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{counts.get(v) || 0}</span>
            </button>
          )
        })}
        {matched.length > MAX_LIST && (
          <div data-refine style={{ padding: '6px 10px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Mostrando {MAX_LIST} de {matched.length} — refine a busca
          </div>
        )}
        {matched.length === 0 && (
          <div style={{ padding: '6px 10px', color: 'var(--text-faint)' }}>Nenhum valor</div>
        )}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', padding: '6px 10px', borderTop: '1px solid var(--border)' }}>
        <button onClick={() => onChange(setState(cond, shown, 'include'))} style={barBtn}>Incluir os mostrados</button>
        <button onClick={() => onChange(setState(cond, shown, 'exclude'))} style={barBtn}>Excluir os mostrados</button>
        <button onClick={() => onChange(null)} style={barBtn}>Limpar a coluna</button>
      </div>
    </div>,
    document.body,
  )
}

/** Chip de um filtro ligado: clique reabre o filtro; ✕ tira. */
function Chip({ label, onOpen, onRemove }) {
  return (
    <span data-chip style={{
      display: 'inline-flex', alignItems: 'center', maxWidth: '360px',
      border: '1px solid var(--accent)', background: 'var(--accent-light)', borderRadius: '12px',
      color: 'var(--text)', fontSize: '11px',
    }}>
      <button onClick={onOpen} disabled={!onOpen} title={label} style={{
        border: 'none', background: 'transparent', font: 'inherit', color: 'inherit', padding: '2px 4px 2px 9px',
        cursor: onOpen ? 'pointer' : 'default', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>{label}</button>
      <button onClick={onRemove} aria-label={`Tirar o filtro ${label}`} title="Tirar este filtro" style={{
        border: 'none', background: 'transparent', font: 'inherit', color: 'var(--text-muted)',
        padding: '2px 8px 2px 2px', cursor: 'pointer',
      }}>✕</button>
    </span>
  )
}

/** Texto do chip: «é Recife, Natal · não é Belém» (ate 3 valores por lista). */
function describeCond(cond) {
  const list = (vs) => vs.slice(0, 3).map(valueLabel).join(', ') + (vs.length > 3 ? ` +${vs.length - 3}` : '')
  const parts = []
  if (cond.include.length) parts.push(`é ${list(cond.include)}`)
  if (cond.exclude.length) parts.push(`não é ${list(cond.exclude)}`)
  return parts.join(' · ')
}

/**
 * Posicao do painel: logo abaixo do cabecalho, sem sair da janela (encosta na
 * borda); sem espaco embaixo, abre para cima.
 */
function placePopover(anchor) {
  const r = anchor?.getBoundingClientRect?.() || { left: 8, top: 40, bottom: 40 }
  const vw = window.innerWidth || 1024
  const vh = window.innerHeight || 768
  const left = Math.max(8, Math.min(r.left, vw - POPOVER_WIDTH - 8))
  const below = vh - r.bottom - 10
  if (below >= 240 || below >= r.top) return { left, top: r.bottom + 2, maxHeight: Math.max(160, below) }
  return { left, bottom: vh - r.top + 2, maxHeight: Math.max(160, r.top - 10) }
}

/** Ordem/filtro guardados que ainda valem: so colunas que existem no arquivo. */
function keepKnown(list, columns) {
  return Array.isArray(list) ? list.filter(x => columns.includes(x.id)) : []
}

/** Texto padrao de uma celula: null/undefined viram vazio. */
function defaultText(v) {
  return v == null ? '' : String(v)
}

/** Escapa um valor para usar dentro de um seletor de atributo CSS. */
function cssEscape(s) {
  return String(s).replace(/["\\]/g, '\\$&')
}

const NO_PINS = new Set()
const MAX_SORT_LEVELS = 3
const SUPERSCRIPT = ['¹', '²', '³']
const MAX_LIST = 200 // valores mostrados no painel; acima disso, «refine a busca»
const POPOVER_WIDTH = 260

const thStyle = {
  padding: '8px 12px', textAlign: 'left', fontWeight: '500',
  background: 'var(--gray-light)', borderBottom: '2px solid var(--border)',
  borderRight: '1px solid var(--border)', whiteSpace: 'nowrap', overflow: 'hidden',
  fontSize: '12px', color: 'var(--text)',
}
const tdStyle = {
  padding: '6px 12px', borderRight: '1px solid var(--border)', overflow: 'hidden',
  cursor: 'cell',
}
const barBtn = {
  fontSize: '11px', padding: '3px 8px', borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)', background: 'var(--surface)',
  color: 'var(--text)', cursor: 'pointer',
}
````

## Edicao 3 — `src/viewers/CsvViewer.jsx` · substituir o arquivo INTEIRO

**Substituir todo o conteudo por** (151 linhas, LF):

````
import { useState, useMemo, useEffect } from 'react'
import Papa from 'papaparse'
import { useApp } from '../context/AppContext'
import DataGrid from '../components/DataGrid'

/**
 * Visualizador/editor de CSV. Desde a fase 2b (spec 261123, DEC-013) a tabela
 * em si e o DataGrid compartilhado; aqui ficam o que e do CSV: ler e regravar
 * o arquivo no formato original, a barra (busca, contagem, «+ Linha») e o
 * «Desfazer» da exclusao de linha. Filtros por coluna, chips e ordem em niveis
 * sao da grade (fase 3a); a busca, a ordem e os filtros ficam guardados por
 * arquivo aberto no AppContext (D3, DEC-015).
 */
export default function CsvViewer() {
  const { activeFile, updateContent, getGridState, saveGridState } = useApp()
  // Estado da grade deste arquivo (D3): sobrevive a trocar de aba, some ao fechar
  const gridKey = activeFile ? `${activeFile.id}|csv` : null
  const [search, setSearch] = useState(() => (gridKey && getGridState(gridKey)?.search) || '')
  useEffect(() => { if (gridKey) saveGridState(gridKey, { search }) }, [gridKey, search, saveGridState])
  const [visibleCount, setVisibleCount] = useState(0)
  // Pedido para a grade abrir uma celula (o «+ Linha» abre a 1a da linha nova)
  const [editRequest, setEditRequest] = useState(null)

  const { data, headers } = useMemo(() => {
    if (!activeFile?.content) return { data: [], headers: [] }
    const result = Papa.parse(activeFile.content, { header: true, skipEmptyLines: true })
    return { data: result.data, headers: result.meta.fields || [] }
  }, [activeFile?.content])

  // Regrava o CSV no formato do arquivo aberto: mesmo fim de linha (o
  // Papa.unparse usa CRLF por padrao) e a quebra final, se havia. Antes toda
  // edicao num CSV LF reescrevia o arquivo inteiro (analise 261117, decisao 3).
  // `columns` fixa a ordem das colunas pelo cabecalho original.
  const serialize = (rows) => {
    const nl = activeFile.content.includes('\r\n') ? '\r\n' : '\n'
    const out = Papa.unparse(rows, { newline: nl, columns: headers })
    return activeFile.content.endsWith('\n') ? out + nl : out
  }

  // A grade devolve o indice ORIGINAL da linha (FIX-002): grava no `data` cru,
  // seja qual for o filtro ou a ordem na tela.
  const commitValue = (dataIdx, col, val) => {
    const newData = data.map((r, i) => (i === dataIdx ? { ...r, [col]: val } : r))
    updateContent(activeFile.id, serialize(newData))
  }

  // + Linha: a linha nova entra «a vista» na grade mesmo com busca ou filtro
  // ligados (D2, DEC-015) — por isso nao limpa mais a busca nem os filtros, como
  // fazia desde a 0.1.10 (analise 261117, U11) — e ja abre a primeira celula.
  const addRow = () => {
    const emptyRow = Object.fromEntries(headers.map(h => [h, '']))
    updateContent(activeFile.id, serialize([...data, emptyRow]))
    if (headers.length) setEditRequest({ rowIdx: data.length, col: headers[0], nonce: Date.now() })
  }

  // Ultima linha excluida, para o «Desfazer» da barra (analise 261117, U2).
  // O Ctrl+Z do arquivo (fase 2a) tambem desfaz a exclusao.
  const [lastDeleted, setLastDeleted] = useState(null) // { dataIdx, row }

  const deleteRow = (dataIdx) => {
    setLastDeleted({ dataIdx, row: data[dataIdx] })
    updateContent(activeFile.id, serialize(data.filter((_, i) => i !== dataIdx)))
  }

  const undoDelete = () => {
    if (!lastDeleted) return
    const { dataIdx, row } = lastDeleted
    updateContent(activeFile.id, serialize([...data.slice(0, dataIdx), row, ...data.slice(dataIdx)]))
    setLastDeleted(null)
  }

  if (!activeFile) return null

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Barra */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        padding: '8px 16px', borderBottom: '1px solid var(--border)',
        background: 'var(--surface)', flexShrink: 0,
      }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Buscar (sem acento)…"
          style={{
            padding: '5px 10px', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)', fontSize: '13px',
            background: 'var(--bg)', color: 'var(--text)',
            outline: 'none', width: '220px',
          }}
        />
        {search && (
          <button onClick={() => setSearch('')} style={{
            fontSize: '11px', color: 'var(--text-faint)', padding: '3px 7px',
            borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
            background: 'var(--surface)', cursor: 'pointer',
          }}>✕ limpar</button>
        )}
        <span style={{ color: 'var(--text-faint)', fontSize: '12px' }}>
          {visibleCount} / {data.length} linhas · {headers.length} colunas
        </span>
        {lastDeleted && (
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Linha {lastDeleted.dataIdx + 1} excluída ·
            <button onClick={undoDelete} style={{
              fontSize: '11px', padding: '3px 8px', borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)', background: 'var(--surface)',
              color: 'var(--text)', cursor: 'pointer',
            }}>Desfazer</button>
          </span>
        )}
        <button
          onClick={addRow}
          style={{
            marginLeft: 'auto', padding: '5px 12px', fontSize: '12px',
            background: 'var(--green-light)', color: 'var(--green)',
            border: '1px solid var(--green)', borderRadius: 'var(--radius-sm)',
            cursor: 'pointer', fontWeight: '500',
          }}
        >+ Linha</button>
      </div>

      {headers.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
          Arquivo CSV vazio ou inválido.
        </div>
      ) : (
        <DataGrid
          columns={headers}
          rows={data}
          search={search}
          onSearchChange={setSearch}
          initialState={getGridState(gridKey)}
          onStateChange={state => saveGridState(gridKey, state)}
          onCommit={commitValue}
          onDeleteRow={deleteRow}
          editRequest={editRequest}
          onVisibleCountChange={setVisibleCount}
        />
      )}

      <div style={{
        padding: '4px 16px', borderTop: '1px solid var(--border)',
        background: 'var(--surface)', fontSize: '11px', color: 'var(--text-faint)', flexShrink: 0,
      }}>
        Clique seleciona · setas movem · Enter, F2 ou digitar edita · Enter confirma e desce · Tab confirma e avança · Esc cancela · Delete limpa · clique no cabeçalho ordena (3º clique tira a ordem; Shift+clique soma nível) · ▾ filtra por valores (Alt+↓) · lixeira exclui (Desfazer na barra ou Ctrl+Z)
      </div>
    </div>
  )
}
````

## Edicao 4a — `src/context/AppContext.jsx` · estado das grades por arquivo

**Ancora:**

````
  const [histVersion, setHistVersion] = useState(0)
````

**Substituir por:**

````
  const [histVersion, setHistVersion] = useState(0)

  // Estado das grades por arquivo aberto (D3, DEC-015): ordem, filtros e busca
  // de cada tabela, para trocar de aba e voltar sem perder. A grade remonta a
  // cada aba (FIX-003), entao o estado mora aqui. Chave = `${id}|<secao>` (o
  // CSV usa `|csv`; o JSON, o caminho da secao). Ref, nao estado: a grade le
  // so ao montar e grava a cada mudanca, sem re-renderizar o app. Fechar o
  // arquivo apaga; recarregar a pagina perde (fora de escopo na spec 261130).
  const gridStateRef = useRef({})
  const getGridState = useCallback((key) => gridStateRef.current[key], [])
  const saveGridState = useCallback((key, patch) => {
    gridStateRef.current[key] = { ...gridStateRef.current[key], ...patch }
  }, [])
````

## Edicao 4b — `src/context/AppContext.jsx` · fechar o arquivo apaga o estado

**Ancora:**

````
    delete histRef.current[id]
````

**Substituir por:**

````
    delete histRef.current[id]
    for (const k of Object.keys(gridStateRef.current)) if (k.startsWith(`${id}|`)) delete gridStateRef.current[k]
````

## Edicao 4c — `src/context/AppContext.jsx` · expor no contexto

**Ancora:**

````
      undo, redo, canUndo, canRedo, histVersion,
````

**Substituir por:**

````
      undo, redo, canUndo, canRedo, histVersion,
      getGridState, saveGridState,
````

## Edicao 5a — `src/viewers/JsonViewer.jsx` · estado da tabela por secao

**Ancora:**

````
function ArrayTable({ value, path, onUpdate }) {
````

**Substituir por:**

````
function ArrayTable({ value, path, onUpdate }) {
  // Ordem, filtros e busca desta tabela guardados por arquivo e secao (D3)
  const { activeFile, getGridState, saveGridState } = useApp()
  const gridKey = `${activeFile?.id}|${JSON.stringify(path)}`
````

## Edicao 5b — `src/viewers/JsonViewer.jsx` · passar o estado a grade

**Ancora:**

````
          maxHeight={TABLE_MAX_HEIGHT}
````

**Substituir por:**

````
          maxHeight={TABLE_MAX_HEIGHT}
          initialState={getGridState(gridKey)}
          onStateChange={state => saveGridState(gridKey, state)}
````

## Edicao 5c — `src/viewers/JsonViewer.jsx` · rodape da tabela

**Ancora:**

````
        {value.length} linhas · clique seleciona · setas movem · Enter, F2 ou digitar edita · Enter grava e desce · Tab avança · Esc cancela · clique no cabeçalho ordena · o nº da linha (ou Shift+Enter) abre o registro completo{canEdit ? '' : ' · edição indisponível para esta seção'}
````

**Substituir por:**

````
        {value.length} linhas · clique seleciona · setas movem · Enter, F2 ou digitar edita · Enter grava e desce · Tab avança · Esc cancela · clique no cabeçalho ordena (Shift+clique soma nível) · ▾ filtra por valores (Alt+↓) · o nº da linha (ou Shift+Enter) abre o registro completo{canEdit ? '' : ' · edição indisponível para esta seção'}
````

## Edicao 6a — `meta/CONTEXT.md` · nota da revisao

**Ancora:**

````
> **Mudanças nesta revisão (2026-11-10):** (1) árvore do projeto atualizada — entram `CLAUDE.md`, `INSTRUCOES-DO-PROJETO.md`, `.claude/`, `.flatdropignore`, `meta/SPEC.md`, `meta/workorders/`; saem `meta/ASU/` (movido para fora do repo) e `meta/HISTORICO.md` (já apagado); (2) a seção «Sobre o sistema de documentação» foi reescrita para o modo Code; (3) as sub-armadilhas do ASU saíram daqui para HISTORY.md §5 (o ASU foi desligado, o conhecimento fica como histórico); (4) **«📁 Arquivos Críticos» veio do STATUS para cá** — é conhecimento estável, e o template do kit o põe no CONTEXT; (5) «sessão» → «conversa/dia» onde a frase manda fazer algo. **2026-11-11 (DEC-012):** PDF passa a abrir no visualizador nativo do navegador, num `<iframe>`; `pdfjs-dist` sai da stack (linha da tabela, árvore e armadilha #1 ajustadas). **2026-11-21 (merge do KCM v1.160.1):** nova seção «Build e validação (a rede deste projeto)»; a árvore ganha `LICENSE`, `meta/GUIA-DO-KIT.md`, `meta/SETUP.md` e `meta/analises/`. **2026-11-25 (fase 2b):** CSV passa a usar o `DataGrid` (seção «Como o CsvViewer e o DataGrid funcionam» reescrita); stack ganha `@tanstack/react-table`; árvore e Arquivos Críticos com o `DataGrid.jsx`. **2026-11-25 (fase 2c):** `ArrayTable` reescrito no `DataGrid` (itens 4–5 do Modo Formulário), sem paginação nem `ROW_CLICK_DELAY`; Arquivos Críticos atualizados.
````

**Substituir por:**

````
> **Mudanças nesta revisão (2026-11-10):** (1) árvore do projeto atualizada — entram `CLAUDE.md`, `INSTRUCOES-DO-PROJETO.md`, `.claude/`, `.flatdropignore`, `meta/SPEC.md`, `meta/workorders/`; saem `meta/ASU/` (movido para fora do repo) e `meta/HISTORICO.md` (já apagado); (2) a seção «Sobre o sistema de documentação» foi reescrita para o modo Code; (3) as sub-armadilhas do ASU saíram daqui para HISTORY.md §5 (o ASU foi desligado, o conhecimento fica como histórico); (4) **«📁 Arquivos Críticos» veio do STATUS para cá** — é conhecimento estável, e o template do kit o põe no CONTEXT; (5) «sessão» → «conversa/dia» onde a frase manda fazer algo. **2026-11-11 (DEC-012):** PDF passa a abrir no visualizador nativo do navegador, num `<iframe>`; `pdfjs-dist` sai da stack (linha da tabela, árvore e armadilha #1 ajustadas). **2026-11-21 (merge do KCM v1.160.1):** nova seção «Build e validação (a rede deste projeto)»; a árvore ganha `LICENSE`, `meta/GUIA-DO-KIT.md`, `meta/SETUP.md` e `meta/analises/`. **2026-11-25 (fase 2b):** CSV passa a usar o `DataGrid` (seção «Como o CsvViewer e o DataGrid funcionam» reescrita); stack ganha `@tanstack/react-table`; árvore e Arquivos Críticos com o `DataGrid.jsx`. **2026-11-25 (fase 2c):** `ArrayTable` reescrito no `DataGrid` (itens 4–5 do Modo Formulário), sem paginação nem `ROW_CLICK_DELAY`; Arquivos Críticos atualizados. **2026-12-01 (fase 3a, wo0014):** filtro por valores no ▾ do cabeçalho, chips, ordenação em níveis, linha «à vista» e estado da grade por arquivo aberto (DEC-015) — árvore com `src/components/grid/filter.js`; `gridStateRef` na seção do AppContext; seção do CsvViewer/DataGrid e Arquivos Críticos atualizados; linha da stack com as facetas em uso.
````

## Edicao 6b — `meta/CONTEXT.md` · linha da stack

**Ancora:**

````
| Tabela (lógica) | `@tanstack/react-table` | 8.21.3 | Headless: ordenar, filtrar (e, nas fases 3–4, facetas e agrupar); o visual é nosso — DEC-013 |
````

**Substituir por:**

````
| Tabela (lógica) | `@tanstack/react-table` | 8.21.3 | Headless: ordenar (em níveis), filtrar e facetas (desde 0.1.14; agrupar na fase 4); o visual é nosso — DEC-013 |
````

## Edicao 6c — `meta/CONTEXT.md` · arvore

**Ancora:**

````
    │   ├── DataGrid.jsx                  # grade compartilhada (TanStack Table v8): ordenar, filtrar, seleção por teclado, edição por cima da célula
````

**Substituir por:**

````
    │   ├── DataGrid.jsx                  # grade compartilhada (TanStack Table v8): ordenar, filtrar, seleção por teclado, edição por cima da célula
    │   ├── grid/
    │   │   └── filter.js                 # motor ÚNICO de filtro da grade: fold (sem acento), condição de valores; a 3b soma padrões e faixas — DEC-015
````

## Edicao 6d — `meta/CONTEXT.md` · gridStateRef no AppContext

**Ancora:**

````
- `modes` — objeto `Record<id, 'preview'|'edit'|'source'|'view'|'form'>`. Um modo por arquivo, independente — trocar de arquivo preserva o modo de cada um (DEC-006).
````

**Substituir por:**

````
- `modes` — objeto `Record<id, 'preview'|'edit'|'source'|'view'|'form'>`. Um modo por arquivo, independente — trocar de arquivo preserva o modo de cada um (DEC-006).
- `gridStateRef` — ref (não estado) com a ordem, os filtros e a busca de cada grade, por arquivo aberto (D3, DEC-015, desde 0.1.14). Chave = `${id}|csv` no CSV e `${id}|<caminho da seção em JSON>` no JSON. Exposto por `getGridState(chave)` (a grade lê só ao montar — ela remonta a cada aba, FIX-003) e `saveGridState(chave, parcial)` (mescla). `closeFile` apaga as chaves do arquivo; recarregar a página perde tudo (fora de escopo na spec 261130).
````

## Edicao 6e — `meta/CONTEXT.md` · CsvViewer

**Ancora:**

````
- **`CsvViewer.jsx`** cuida do que é do CSV: `Papa.parse(content, { header: true, skipEmptyLines: true })` → `{ data, headers }`; `serialize` regrava no formato original (fim de linha, quebra final, ordem das colunas — DEC-013); a barra (filtro, contagem, «+ Linha») e o «Desfazer» da exclusão. A tabela em si é o `DataGrid`.
````

**Substituir por:**

````
- **`CsvViewer.jsx`** cuida do que é do CSV: `Papa.parse(content, { header: true, skipEmptyLines: true })` → `{ data, headers }`; `serialize` regrava no formato original (fim de linha, quebra final, ordem das colunas — DEC-013); a barra (busca, contagem, «+ Linha») e o «Desfazer» da exclusão. A tabela em si é o `DataGrid`. Desde 0.1.14 a busca fica guardada por arquivo (`getGridState`) e o «+ Linha» não limpa mais a busca nem os filtros: a linha nova entra «à vista» (D2).
````

## Edicao 6f — `meta/CONTEXT.md` · filtro, niveis, a vista, estado, teclado

**Ancora:**

````
- **Ordenação:** as duas células numéricas → por número; senão, por texto; vazio NÃO vale 0. Clique no cabeçalho: crescente → decrescente → sem ordem.
````

**Substituir por:**

````
- **Ordenação:** as duas células numéricas → por número; senão, por texto; vazio NÃO vale 0. Clique no cabeçalho: crescente → decrescente → sem ordem.
- **Filtro por valores (fase 3a, desde 0.1.14, DEC-015):** o ▾ de cada cabeçalho abre um painel (portal no `body`, posição fixa — não mexe na geometria) com os valores da coluna e a contagem com os filtros das OUTRAS colunas (`getFacetedUniqueValues`, calculado só ao abrir). A lista é congelada na abertura (só valores com contagem > 0, mais os já citados no filtro), ordenada por `compareText`, mostra até 200 e pede «refine a busca». Três estados por valor (clique: neutro → inclui → exclui; botão direito ao contrário). A condição `{ type: 'set', include, exclude }` vai em `columnFilters`; o `filterFn` e a busca usam o motor `src/components/grid/filter.js` sobre o texto da célula (`toText`), sem acento (`fold`). Chips na barra da grade: no CSV ela só aparece com filtro ligado; no JSON aparece sempre, com a busca e a contagem.
- **Ordenação em níveis:** Shift+clique soma nível (até 3; um 4º é ignorado — o TanStack descartaria o 1º), inverte ou tira; com mais de um nível o cabeçalho mostra ▲¹ ▼². O clique simples é tratado à mão (`onHeaderClick`): só a coluna clicada, crescente → decrescente → sem ordem. A opção do TanStack 8.21.3 é `maxMultiSortColCount`.
- **Linha «à vista» (D2):** a linha gravada (`commit`) ou criada pelo «+ Linha» (`editRequest`) entra em `pins` e passa em todos os filtros até o filtro ou a busca mudar — ou até o nº de linhas mudar (excluir, desfazer: a identidade é o índice). Fora do filtro, o nº da linha ganha um ponto âmbar. A busca vai ao TanStack como objeto `{ q, pins }`, sempre «ligada», para que trocar `pins` refaça o filtro.
- **Estado guardado (D3):** a grade recebe `initialState` (lido só na montagem) e devolve `onStateChange({ sorting, columnFilters[, search] })`. A busca é controlada por quem usa a grade (props `search` + `onSearchChange`, o CSV) ou é da própria grade (o JSON).
- **Teclado da 3a:** Alt+↓ abre o filtro da coluna da célula selecionada; Esc fecha e devolve o foco à grade. Ctrl+Z/Ctrl+Y continuam fora da grade.
````

## Edicao 6g — `meta/CONTEXT.md` · medida de 50 mil linhas

**Ancora:**

````
- **Sem virtualização ainda:** todas as linhas visíveis vão para o DOM. CSV muito grande pode ficar lento — medir com `../261112-roteiro-teste/teste-50k.csv` antes da fase 3 (spec 261123).
````

**Substituir por:**

````
- **Sem virtualização ainda:** todas as linhas visíveis vão para o DOM. 50 mil linhas (`../261112-roteiro-teste/teste-50k.csv`) abrem em poucos segundos e rolam sem travar `[relatado pelo dono, 0.1.12]`. Motor da 3a com 50 mil linhas, sem DOM: faceta do `id` 92 ms, filtro 25 ms, busca + filtro 149 ms `[medido pelo chat em 2026-12-01, contêiner]`.
````

## Edicao 6h — `meta/CONTEXT.md` · arquivos criticos

**Ancora:**

````
- `src/components/DataGrid.jsx` — grade compartilhada (DEC-013). A edição volta pelo índice ORIGINAL da linha (FIX-002); a largura das colunas é fixa depois da abertura (FIX-005); Ctrl+Z não é tratado aqui (é do arquivo). Mexer aqui afeta o CSV e o JSON (rode os dois roteiros). Props opcionais que o JSON usa: `toText`, `renderCell`, `canEditCell`, `onOpenRow`, `maxHeight`; `onCommit` pode recusar com `{ ok: false, error }`.
````

**Substituir por:**

````
- `src/components/DataGrid.jsx` — grade compartilhada (DEC-013). A edição volta pelo índice ORIGINAL da linha (FIX-002); a largura das colunas é fixa depois da abertura (FIX-005); Ctrl+Z não é tratado aqui (é do arquivo). Mexer aqui afeta o CSV e o JSON (rode os dois roteiros). Props opcionais que o JSON usa: `toText`, `renderCell`, `canEditCell`, `onOpenRow`, `maxHeight`; `onCommit` pode recusar com `{ ok: false, error }`. Desde 0.1.14: `search`/`onSearchChange` (busca controlada, o CSV), `initialState`/`onStateChange` (estado por arquivo, D3); o filtro passa SEMPRE pelo motor `src/components/grid/filter.js` — filtro novo (3b) entra lá, nunca num segundo motor (M8).
````

## Edicao 7a — `meta/STATUS.md` · versao 0.1.14

**Ancora:**

````
**[0.1.13]** — 2026-11-25 — Fase 2c da grade: a tabela do JSON (Formulário) usa o mesmo `DataGrid` do CSV — sem paginação (rola por dentro), ordenar pelo cabeçalho, célula selecionada com teclado, valor que não serve ao tipo deixa o campo aberto com borda vermelha; o registro completo abre pelo nº da linha ou Shift+Enter (DEC-014). Build verde (`9dc4f65`); **conferido na tela pelo dono em 2026-11-30: 10/10 ok.** Fase 2 da grade fechada.
````

**Substituir por:**

````
**[0.1.14]** — 2026-12-01 — Fase 3a da grade (DEC-015): ▾ no cabeçalho filtra por valores (três estados, contagem com os filtros das outras colunas, busca sem acento, até 200 valores), chips com «Limpar filtros», ordenação em níveis (Shift+clique, até 3), Alt+↓; linha editada fica à vista (o «+ Linha» não limpa mais a busca); filtros, busca e ordem guardados por arquivo aberto; o JSON ganha busca na tabela. Build verde (commit da wo0014); **conferência na tela pendente (roteiro do dono de 2026-12-01).**
**[0.1.13]** — 2026-11-25 — Fase 2c da grade: a tabela do JSON (Formulário) usa o mesmo `DataGrid` do CSV — sem paginação (rola por dentro), ordenar pelo cabeçalho, célula selecionada com teclado, valor que não serve ao tipo deixa o campo aberto com borda vermelha; o registro completo abre pelo nº da linha ou Shift+Enter (DEC-014). Build verde (`9dc4f65`); **conferido na tela pelo dono em 2026-11-30: 10/10 ok.** Fase 2 da grade fechada.
````

## Edicao 7b — `meta/STATUS.md` · backlog da fase 3

**Ancora:**

````
- [ ] **Fase 3 da grade (DEC-013, DEC-015):** spec `meta/specs/261130-grade-de-dados-fase3.md` DECIDIDA em 2026-11-30 (▾ no cabeçalho, linha editada fica à vista, estado por arquivo aberto, 3a e 3b separadas). Próximo: WO da **3a** (filtro por valores com contagem + chips + ordenação em níveis), escrita pelo chat com teste jsdom.
````

**Substituir por:**

````
- [ ] **Fase 3 da grade (DEC-013, DEC-015):** 3a entregue na 0.1.14 (wo0014) — falta a conferência na tela pelo dono. Depois: WO da **3b** (padrões `aço*`/`*terra` palavra a palavra e faixas ≥ ≤ — a Mapoteca tem a lógica em `spec.ts`), spec `meta/specs/261130-grade-de-dados-fase3.md`; o filtro novo entra no motor `src/components/grid/filter.js`.
````

## Edicao 7c — `meta/STATUS.md` · ultima conversa

**Ancora:**

````
**2026-11-30 (chat, wo0012)** — Spec da fase 3 escrita e decidida pelo dono (DEC-015, as quatro recomendações). Próximo: WO da 3a.
````

**Substituir por:**

````
**2026-12-01 (chat, wo0014)** — Fase 3a escrita e testada pelo chat (jsdom: CSV 65/65, JSON 23/23, 3 mil linhas 6/6; motor com 50 mil linhas medido sem DOM). Próximo: roteiro do dono da 0.1.14, depois a WO da 3b.

**2026-11-30 (chat, wo0012)** — Spec da fase 3 escrita e decidida pelo dono (DEC-015, as quatro recomendações). Próximo: WO da 3a.
````

## Edicao 8 — `meta/CHANGELOG.md` · entrada 0.1.14

**Ancora:**

````
## [0.1.13] — 2026-11-25
````

**Substituir por:**

````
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
````

## Edicao 9 — `meta/ROADMAP.md` · fase 3: 3a entregue

**Ancora:**

````
- [ ] Fase 3 — filtro por coluna com facetas e chips; ordenação em níveis (Shift+clique) — spec decidida em 2026-11-30 (DEC-015); entrega em 3a (valores, chips, níveis) e 3b (padrões, faixas).
````

**Substituir por:**

````
- [ ] Fase 3 — filtro por coluna com facetas e chips; ordenação em níveis (Shift+clique) — spec decidida em 2026-11-30 (DEC-015); entrega em 3a (valores, chips, níveis) e 3b (padrões, faixas). — **3a entregue na 0.1.14 (wo0014)**, conferência na tela pendente.
````

## Edicao 10 — `logs/2026-12-01.md` · Conversa 2

**Ancora:**

````
- Conversa nova: ritual + `../261201-HANDOFF-BRIEF.md`; escrever a wo0014.
````

**Substituir por:**

````
- Conversa nova: ritual + `../261201-HANDOFF-BRIEF.md`; escrever a wo0014.

---

## Conversa 2 — chat (planejamento): wo0014 = fase 3a

### Objetivo
Escrever a WO da fase 3a (spec 261130, DEC-015) com teste jsdom e roteiro do dono.

### Feito
- Ritual, `../261201-HANDOFF-BRIEF.md` e o relatório da wo0013 (`../261201-0613-code-fileview-apply-wo0013.txt`) lidos: `cc597ba` empurrado `[medido por instrumento: relatório do Code e git log lido pelo chat]`. Os dois lidos inteiros.
- Código da 3a escrito: `src/components/grid/filter.js` (novo, motor único de filtro), `DataGrid.jsx` (▾ + painel, chips, níveis, linha à vista, estado guardado), `CsvViewer.jsx`, `AppContext.jsx` (`gridStateRef`), `JsonViewer.jsx` (estado por seção).
- Teste do chat (jsdom 24, React 18.3.1, TanStack 8.21.3): CSV 65/65, JSON 23/23, 3 mil linhas 6/6; CSV e JSON falham contra o código de antes (prova de vida). Motor com 50 mil linhas sem DOM: faceta do `id` 92 ms, filtro 25 ms, busca + filtro 149 ms `[medido por instrumento: contêiner do chat]`.
- Escrita a `meta/workorders/261201-wo0014-fase3a-filtro-chips-niveis.md`.

### Decisões (técnicas, dentro da DEC-015)
- A lista do ▾ mostra só os valores que aparecem com os filtros das outras colunas, mais os já citados no filtro, congelada na abertura.
- Um 4º nível de ordenação é ignorado (o TanStack descartaria o 1º, o principal).
- A linha «à vista» sai também quando o nº de linhas muda (a identidade é o índice).
- A busca do CSV continua na barra do CSV; a do JSON mora na barra da grade.

### Aprendizados / armadilhas
- A opção do TanStack 8.21.3 é `maxMultiSortColCount` (o brief dizia `maxMultiSortColNum`, que não existe e é ignorado em silêncio) `[medido: código do pacote]`.
- No meio do trabalho a ponte com o PC caiu. O trabalho seguiu no contêiner do chat a partir do clone público do GitHub (`cc597ba`, o mesmo commit do disco).
- O jsdom não desenha 50 mil linhas na memória do contêiner: a carga fica no motor sem DOM e no roteiro do dono.
- Os testes da fase 2 (`~/g2c`) sumiram com a VM renovada; os novos cobrem a regressão principal (edição pelo índice original sob ordem, Tab/Enter na ordem visível, largura fixa, lixeira + Desfazer, Delete, formato LF/CRLF, tipo do JSON, recuo, registro completo).

### Onde parei
wo0014 escrita. Próximo: aplicar no Code, roteiro do dono da 0.1.14; depois a WO da 3b.
````

## Edicao 11 — `meta/IDEAS.md` · Feedback para o Kit: a ponte caiu

**Ancora:**

````
- **2026-11-25 — Âncora que é título de seção quebra script que corta por título.** Na wo0010 a âncora «## 💬 Última conversa» fez o script do Code (que separa seções por linhas com `## `) parar no meio; a segunda rodada seguiu por idempotência, sem dano. Na mesma WO, o sha1 de DEPOIS pegou um `JsonViewer.jsx` gravado com `\r\r\n`. Lições: em WO, prefira âncora na linha de CONTEÚDO logo abaixo do título; e arquivo substituído inteiro leva sha1 de depois — foi o que segurou o CR duplicado.
````

**Substituir por:**

````
- **2026-11-25 — Âncora que é título de seção quebra script que corta por título.** Na wo0010 a âncora «## 💬 Última conversa» fez o script do Code (que separa seções por linhas com `## `) parar no meio; a segunda rodada seguiu por idempotência, sem dano. Na mesma WO, o sha1 de DEPOIS pegou um `JsonViewer.jsx` gravado com `\r\r\n`. Lições: em WO, prefira âncora na linha de CONTEÚDO logo abaixo do título; e arquivo substituído inteiro leva sha1 de depois — foi o que segurou o CR duplicado.
- **2026-12-01 — A ponte com o PC caiu no meio de uma WO de código.** O `device_bash` parou de responder e as ferramentas da ponte sumiram da sessão. Como o repositório é público, o trabalho seguiu no contêiner do chat a partir do clone do GitHub (mesmo commit do disco) — leitura e teste não pararam. Lições: (1) clone público é canal de reserva para LER e TESTAR, nunca para gravar; (2) bateria de teste do chat que mora só na VM some quando ela é renovada (a da fase 2 sumiu) — guardar os testes fora da VM; (3) a WO só chega ao disco pela ponte ou pelo download + dono.
````

---

## Fora de escopo

- 3b: padroes (`aço*`, `*terra`) e faixas ≥ ≤ — proxima WO, no mesmo `grid/filter.js`.
- Agrupar e totais (fase 4); cards (fase 5); esconder/reordenar colunas; filtro que sobrevive a recarregar a pagina.
- Atualizar a linha «CSV» de «✅ Funcionando» no STATUS (ja estava velha desde a 2b) — fica para a curadoria do chat.

## Armadilhas desta WO

- **Blocos com linhas que comecam por `## `** (Edicao 8, CHANGELOG; Edicao 10, log; e codigo com `//`). Delimite cada bloco pela cerca de QUATRO crases, nunca por linha `## ` — foi o que quebrou o script da wo0010.
- `JsonViewer.jsx` e CRLF na arvore (ver «Fim de linha» no cabecalho).
- Os arquivos substituidos inteiros (Edicoes 1–3) vem do bloco sem a linha da cerca; o arquivo termina com UMA quebra de linha depois da ultima linha do bloco.

---

## Depois de aplicar — conferencia antes do commit

- [ ] `npm run build` sem erro. Erro → PARE (menu do CLAUDE.md, sem commit).
- [ ] sha1 de DEPOIS dos 5 arquivos de codigo = os do cabecalho.
- [ ] `git status --short` → exatamente: `M logs/2026-12-01.md`, `M meta/CHANGELOG.md`, `M meta/CONTEXT.md`, `M meta/IDEAS.md`, `M meta/ROADMAP.md`, `M meta/STATUS.md`, `M src/components/DataGrid.jsx`, `M src/context/AppContext.jsx`, `M src/viewers/CsvViewer.jsx`, `M src/viewers/JsonViewer.jsx`, `?? meta/workorders/261201-wo0014-fase3a-filtro-chips-niveis.md`, `?? src/components/grid/` (12 entradas).
- [ ] Saldo de linhas (`wc -l`, simulado a partir deste texto; unidade = linha):
      `src/components/grid/filter.js` — → 92 (novo) ·
      `src/components/DataGrid.jsx` 369 → 716 (+347) ·
      `src/viewers/CsvViewer.jsx` 144 → 151 (+7) ·
      `src/context/AppContext.jsx` 167 → 181 (+14) ·
      `src/viewers/JsonViewer.jsx` 717 → 722 (+5) ·
      `meta/CONTEXT.md` 244 → 252 (+8) ·
      `meta/STATUS.md` 60 → 63 (+3) ·
      `meta/CHANGELOG.md` 148 → 162 (+14) ·
      `meta/ROADMAP.md` 70 → 70 (+0) ·
      `meta/IDEAS.md` 133 → 134 (+1) ·
      `logs/2026-12-01.md` 21 → 49 (+28). Saldo diferente = VERMELHO.
- [ ] Contagens (`grep -c`, unidade = LINHA; padroes com `^` ancorados):
      `grep -c 'maxMultiSortColCount' src/components/DataGrid.jsx` → 1 ·
      `grep -c "from './grid/filter'" src/components/DataGrid.jsx` → 1 ·
      `grep -c 'getFacetedUniqueValues' src/components/DataGrid.jsx` → 3 ·
      `grep -c "setSearch('')" src/viewers/CsvViewer.jsx` → 1 ·
      `grep -c 'globalFilter' src/viewers/CsvViewer.jsx` → 0 ·
      `grep -c 'gridStateRef' src/context/AppContext.jsx` → 4 ·
      `grep -c 'getGridState' src/viewers/JsonViewer.jsx` → 2 ·
      `grep -c '^\*\*\[0.1.14\]\*\*' meta/STATUS.md` → 1 ·
      `grep -c '^## \[0.1.14\]' meta/CHANGELOG.md` → 1 ·
      `grep -c '^- `gridStateRef`' meta/CONTEXT.md` → 1 ·
      `grep -c '3a entregue na 0.1.14' meta/ROADMAP.md` → 1 ·
      `grep -c '^- \*\*2026-12-01 — A ponte' meta/IDEAS.md` → 1 ·
      `grep -c '^## Conversa 2' logs/2026-12-01.md` → 1.
- [ ] **Chega no ramo?** CSV: `CsvViewer` → `<DataGrid search=… initialState=…>` → ▾ (`data-filter-btn`) → `ColumnFilterPopover` → `cycle` (grid/filter.js) → `setColumnFilter` → `filterFn` → `passes`. JSON: `ArrayTable` → `<DataGrid initialState=… onStateChange=…>` (busca da propria grade) → o mesmo caminho; `getGridState`/`saveGridState` no `AppContext`. O roteiro do dono cobre os dois na tela.
- [ ] Se rodou `npm run dev`, encerre.

## Relatorio de aplicacao *(quem aplica preenche ao terminar)*

O de sempre, DEPOIS do push. Grave em `../AAMMDD-HHMM-code-fileview-apply-wo0014.txt` (`date +%y%m%d-%H%M`).

## Commit — blocos separados, mensagem SEM acento

````
git add src/components/grid/filter.js src/components/DataGrid.jsx src/viewers/CsvViewer.jsx src/context/AppContext.jsx src/viewers/JsonViewer.jsx meta/CONTEXT.md meta/STATUS.md meta/CHANGELOG.md meta/ROADMAP.md meta/IDEAS.md logs/2026-12-01.md meta/workorders/261201-wo0014-fase3a-filtro-chips-niveis.md
````

````
git commit -m "feat(grade): fase 3a - filtro por valores, chips e ordenacao em niveis" -m "Filtro no cabecalho com contagem e tres estados, chips, Shift+clique soma nivel, linha editada fica a vista, filtros e ordem guardados por arquivo aberto (DEC-015). Versao 0.1.14."
````

````
git push
````

*Gerado pelo Kit de Contexto Universal v1.160.1 — 2026-11-21 — esta linha e do KIT: nao funda, substitua pela do pacote mais recente.*
