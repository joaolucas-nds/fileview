import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import {
  useReactTable, getCoreRowModel, getSortedRowModel, getFilteredRowModel,
  getFacetedRowModel, getFacetedUniqueValues,
} from '@tanstack/react-table'
import { Trash2, Maximize2 } from 'lucide-react'
import {
  fold, passes, isActive, isEmpty, cycle, setState, stateOf, valueLabel, compareText,
  addPattern, cyclePattern, removePattern, isValidPattern, parseNum, isNumericColumn, setRange,
} from './grid/filter'
import {
  MAX_GROUP_LEVELS, MAX_GROUP_VALUES, hasTooManyValues, buildTree, flatten, allKeys, keysOf, keepCollapsed,
  aggregate, totalValue, numberStyle, formatTotal,
} from './grid/group'
import GroupBar from './grid/GroupBar'
import CardGrid from './grid/CardGrid'
import { CardBar, ViewSwitch } from './grid/CardBar'
import { keepChoices, resolveCard } from './grid/card'
import { barBtn, placePopover, popoverStyle, useOutsideClose } from './grid/ui'

/**
 * Grade de dados compartilhada (DEC-013; spec 261123, fase 2b). Usada pelo CSV
 * e pelo ArrayTable do JSON (fase 2c). A logica de ordenar e filtrar vem do
 * TanStack Table v8 (headless); o visual e o teclado sao nossos. Fase 3a
 * (spec 261130, DEC-015): filtro por valores no ▾ do cabecalho, chips, busca
 * sem acento, ordenacao em niveis (Shift+clique) e linha editada «a vista».
 * Fase 4 (spec 261202, DEC-017): agrupar em ate 3 niveis, com totais por coluna.
 * Fase 5b (spec 261225, DEC-020): com `cards`, a barra troca entre a tabela e a
 * vista de cards (grid/CardGrid.jsx), um segundo desenho dos mesmos `items`.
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
 * @param {boolean} [cards]  oferece a vista de cards; precisa do `onOpenRow`, que e o clique no card
 * @param {{rowIdx:number, col:string, nonce:number}} [touched]  registro editado FORA da grade
 *        (no registro completo): fica a vista e vai para o grupo novo, como o editado nela
 * @param {{sorting?:object[], columnFilters?:object[], search?:string, grouping?:object, view?:string, card?:object}} [initialState]
 *        estado guardado do arquivo aberto (D3); lido so na montagem
 * @param {(state:object) => void} [onStateChange]  recebe ordem, filtros e
 *        grupos (a busca, quando ela e da grade; a vista e os campos do card, com
 *        `cards`) a cada mudanca, para guardar fora (D3)
 */
export default function DataGrid({
  columns, rows, search: searchProp, onSearchChange, onCommit, onDeleteRow, editRequest, onVisibleCountChange,
  toText = defaultText, renderCell, canEditCell, onOpenRow, maxHeight, initialState, onStateChange,
  cards = false, touched,
}) {
  // Ordem e filtros comecam do estado guardado do arquivo (D3): o ViewerRouter
  // remonta a grade a cada aba (FIX-003), entao o estado vive fora dela.
  // Coluna que nao existe mais no arquivo e descartada.
  const [sorting, setSorting] = useState(() => keepKnown(initialState?.sorting, columns))
  const [columnFilters, setColumnFilters] = useState(() => keepKnown(initialState?.columnFilters, columns))
  // Agrupamento (fase 4): niveis, totais por coluna, grupos recolhidos (chaves)
  // e «So totais» — guardado junto da ordem e dos filtros (DEC-017, D5)
  const [grouping, setGrouping] = useState(() => initGrouping(initialState?.grouping, columns))
  const { levels, totals, collapsed, onlyTotals } = grouping
  // Vista (tabela ou cards) e o que o dono escolheu mostrar no card (DEC-020)
  const [view, setView] = useState(() => (cards && initialState?.view === 'cards' ? 'cards' : 'table'))
  const [cardChoices, setCardChoices] = useState(() => keepChoices(initialState?.card, columns))
  const inCards = view === 'cards'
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
  const [revealed, setRevealed] = useState(0) // sobe quando uma linha muda de grupo: traz a selecao para a tela
  const wrapRef = useRef(null)
  const thRefs = useRef({})
  const filterBtnRef = useRef(null) // «Filtrar ▾» dos cards: la nao ha cabecalho para ancorar o painel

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
  // Coluna do numero mais larga quando ele tambem e o botao do registro
  const numWidth = onOpenRow ? 60 : 44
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

  // `visible` = as linhas que passam no filtro (contagem, totais, grupos);
  // `items` = o que vai para a tela, com as linhas de grupo; `visibleIds` = so
  // as linhas de dados na tela, na ordem dela — por onde o teclado anda.
  const visible = table.getRowModel().rows
  // Nivel cuja coluna passou do teto de valores (um filtro saiu) fica desligado
  // ate voltar a caber, sem sair da barra: 50 mil grupos de 1 linha nao ajudam.
  const suspended = useMemo(
    () => levels.filter(l => hasTooManyValues(visible, l.id, getText)).map(l => l.id), [visible, levels])
  const activeLevels = useMemo(() => levels.filter(l => !suspended.includes(l.id)), [levels, suspended])
  const tree = useMemo(() => buildTree(visible, activeLevels, getText, totals), [visible, activeLevels, totals])
  const items = useMemo(() => (activeLevels.length
    ? flatten(tree, new Set(collapsed), onlyTotals)
    : visible.map(row => ({ kind: 'row', row }))), [tree, activeLevels, visible, collapsed, onlyTotals])
  const visibleIds = useMemo(() => items.filter(i => i.kind === 'row').map(i => i.row.id), [items])
  const activeFilters = columnFilters.filter(f => isActive(f.value))

  useEffect(() => { onVisibleCountChange?.(visible.length) }, [visible.length, onVisibleCountChange])

  // Guarda ordem, filtros (e a busca, quando e da grade) do arquivo aberto (D3)
  useEffect(() => {
    const state = { sorting, columnFilters, grouping, ...(cards ? { view, card: cardChoices } : {}) }
    onStateChange?.(searchControlled ? state : { ...state, search: ownSearch })
  }, [sorting, columnFilters, ownSearch, grouping, view, cardChoices]) // eslint-disable-line react-hooks/exhaustive-deps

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
    // Com grupos, a linha nova cai em «(vazio)»: abre o caminho ate ela
    reveal(cell.rowId)
  }, [editRequest?.nonce]) // eslint-disable-line react-hooks/exhaustive-deps

  // Abre os grupos que contem a linha (e sai do «So totais», que a esconderia)
  const reveal = (rowId) => {
    const row = rows[Number(rowId)]
    if (!row || !levels.length) return
    const keys = keysOf(col => toText(row[col]), activeLevels)
    setGrouping(g => ({ ...g, onlyTotals: false, collapsed: g.collapsed.filter(k => !keys.includes(k)) }))
    setRevealed(n => n + 1)
  }
  // Editar uma coluna de agrupamento muda a linha de grupo (DEC-017, D3). O
  // destino so se conhece com o valor ja gravado (o JSON converte o tipo), por
  // isso `commit` deixa o pedido aqui e ele e atendido quando `rows` muda.
  const movedRef = useRef(null)
  useEffect(() => {
    if (movedRef.current == null) return
    reveal(movedRef.current)
    movedRef.current = null
  }, [rows]) // eslint-disable-line react-hooks/exhaustive-deps

  // Editado no registro completo (nos cards, o unico jeito de editar): mesma
  // regra da celula — fica a vista (D2) e acompanha a linha de grupo (D3).
  useEffect(() => {
    if (!touched) return
    pin(String(touched.rowIdx))
    if (activeLevels.some(l => l.id === touched.col)) reveal(String(touched.rowIdx))
  }, [touched?.nonce]) // eslint-disable-line react-hooks/exhaustive-deps

  // A celula selecionada fica sempre a vista (setas levam para fora da tela)
  useEffect(() => {
    if (!selected || !wrapRef.current) return
    const el = wrapRef.current.querySelector(`[data-cell="${cssEscape(selected.rowId + '|' + selected.col)}"]`)
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [selected, revealed, view])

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
    movedRef.current = null
    if (value === valueOf(cell.rowId, cell.col)) return true
    const r = onCommit(Number(cell.rowId), cell.col, value)
    if (r && r.ok === false) { setEditErr(r.error || 'Valor inválido'); return false }
    setEditErr(null)
    pin(cell.rowId)
    if (activeLevels.some(l => l.id === cell.col)) movedRef.current = cell.rowId
    return true
  }
  // A edicao desta celula acabou de mudar a linha de grupo? Entao a selecao vai
  // com ela, em vez de descer para a vizinha do grupo antigo (D3).
  const justMoved = (cell) => movedRef.current === cell.rowId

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
    // Celula selecionada fora da tela (grupo recolhido, filtro) nao recebe tecla:
    // Delete apagaria um valor que ninguem ve
    const sel = selected && visibleIds.includes(selected.rowId) ? selected : null
    // Alt+↓ abre o filtro da coluna da celula selecionada (fase 3a)
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key === 'ArrowDown') {
      if (selected) { e.preventDefault(); openFilter(selected.col) }
      return
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (!sel) {
      if (visibleIds.length && ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.key)) {
        e.preventDefault(); setSelected({ rowId: visibleIds[0], col: columns[0] })
      }
      return
    }
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
    if (moves[e.key]) {
      e.preventDefault()
      const next = neighbor(sel, moves[e.key][0], moves[e.key][1], false)
      if (next) setSelected(next)
      return
    }
    if (e.key === 'Enter' && e.shiftKey && onOpenRow) { e.preventDefault(); onOpenRow(Number(sel.rowId)); return }
    if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); startEdit(sel); return }
    if (e.key === 'Delete' || e.key === 'Backspace') {
      // Limpar um valor que o tipo nao aceita vazio (numero, true/false) abre o
      // campo vazio com o motivo, em vez de falhar calado
      e.preventDefault()
      if (!editable(sel)) return
      if (!commit(sel, '')) { setEditing(sel); setEditVal('') }
      return
    }
    if (e.key === 'Escape') { e.preventDefault(); setSelected(null); return }
    if (e.key === 'Tab') {
      const next = neighbor(sel, 0, e.shiftKey ? -1 : 1, true)
      if (next) { e.preventDefault(); setSelected(next) }
      return
    }
    // Tecla imprimivel: comeca a editar SUBSTITUINDO o valor, como numa planilha
    if (e.key.length === 1) { e.preventDefault(); startEdit(sel, e.key) }
  }

  // Teclado dentro do campo de edicao
  const onEditKeyDown = (e) => {
    if (e.key === 'Enter') {
      // Enter confirma e desce uma linha (planilha); na ultima, fica onde esta
      e.preventDefault()
      if (!commit(editing, editVal)) return
      const down = justMoved(editing) ? null : neighbor(editing, 1, 0, false)
      setSelected(down || editing)
      setEditing(null)
      focusGrid()
    } else if (e.key === 'Tab') {
      // Tab confirma e abre a proxima celula na ordem visivel; na borda, fecha
      e.preventDefault()
      if (!commit(editing, editVal)) return
      let next = neighbor(editing, 0, e.shiftKey ? -1 : 1, true)
      // Na borda da linha que mudou de grupo, a vizinha de tela ja e outra: fica nela
      if (next && justMoved(editing) && next.rowId !== editing.rowId) next = null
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

  // Filtro de uma coluna: condicao VAZIA tira a coluna da lista. A inativa que
  // guarda algo (padrao neutro, faixa com texto invalido) fica, sem chip (3b).
  const setColumnFilter = (col, cond) => setColumnFilters(prev => {
    const i = prev.findIndex(f => f.id === col)
    if (isEmpty(cond)) return prev.filter(f => f.id !== col)
    if (i === -1) return [...prev, { id: col, value: cond }]
    const next = [...prev]
    next[i] = { id: col, value: cond }
    return next
  })
  const condOf = (col) => columnFilters.find(f => f.id === col)?.value
  const openFilter = (col) => {
    if (inCards) { setFilterCol(col); return }
    thRefs.current[col]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
    setFilterCol(col)
  }
  // Esc devolve o foco a grade (e a celula selecionada); clique fora, nao —
  // o foco vai para onde se clicou.
  const closeFilter = (backToGrid) => { setFilterCol(null); if (backToGrid) focusGrid() }
  // Com um campo aberto (valor recusado) a troca espera: a tabela sumiria com o que foi digitado
  const changeView = (v) => { if (!editing) { setFilterCol(null); setView(v) } }
  const clearAll = () => { setColumnFilters([]); if (search) setSearch('') }

  // Mudancas do agrupamento. Com um campo aberto (valor recusado, FIX-004) nada
  // muda: recolher o grupo esconderia o campo com o que foi digitado.
  const changeGrouping = (patch) => { if (!editing) setGrouping(g => ({ ...g, ...patch })) }
  const setLevels = (next) => changeGrouping({
    levels: next, collapsed: keepCollapsed(collapsed, next), onlyTotals: next.length > 0 && onlyTotals,
  })
  const setTotal = (col, fn) => {
    const next = { ...totals }
    if (fn) next[col] = fn; else delete next[col]
    changeGrouping({ totals: next })
  }
  // Clique recolhe ou abre o grupo; Alt+clique, todos os do mesmo nivel
  const toggleGroup = (node, open, wholeLevel) => {
    const keys = new Set(wholeLevel ? allKeys(tree, node.level) : [node.key])
    const rest = collapsed.filter(k => !keys.has(k))
    changeGrouping({ collapsed: open ? [...rest, ...keys] : rest })
  }

  // Totais: formato de cada coluna e «Total geral» (as linhas que passam no filtro)
  const totalCols = columns.filter(c => totals[c])
  const totalStyles = useMemo(
    () => Object.fromEntries(totalCols.map(c => [c, numberStyle(rows.map(r => toText(r[c])))])), [rows, totals]) // eslint-disable-line react-hooks/exhaustive-deps
  const grand = useMemo(
    () => Object.fromEntries(totalCols.map(c => [c, aggregate(visible, c, getText)])), [visible, totals]) // eslint-disable-line react-hooks/exhaustive-deps
  // Coluna com total alarga, se preciso, para o maior total possivel caber: numero
  // cortado engana. Medido so ao ESCOLHER o total; editar e filtrar nao mexem na
  // largura (FIX-005).
  const colWidths = useMemo(() => columns.map((c, i) => (totals[c]
    ? Math.max(widths[i], Math.round(widestTotal(rows.map(r => toText(r[c])), totals[c]) * 7.8 + 52)) : widths[i])),
  [widths, totals]) // eslint-disable-line react-hooks/exhaustive-deps
  const [labelFrom, labelTo] = labelRun(columns.map(c => !!totals[c]), numWidth, colWidths)

  const totalWidth = numWidth + colWidths.reduce((a, b) => a + b, 0) + (onDeleteRow ? 36 : 0)
  const card = useMemo(() => resolveCard(cardChoices, columns, rows), [cardChoices, widthKey, rows]) // eslint-disable-line react-hooks/exhaustive-deps
  const hasAny = activeFilters.length > 0 || search !== ''
  const multiSort = sorting.length > 1
  // Coluna do filtro aberto e numerica? (decide a aba «Faixa» ou «Padroes»)
  const filterNumeric = useMemo(
    () => (filterCol ? isNumericColumn(rows.map(r => toText(r[filterCol]))) : false),
    [filterCol, rows], // eslint-disable-line react-hooks/exhaustive-deps
  )
  // Linha de grupo da mesma altura das outras: a lixeira e quem faz a do CSV
  const rowHeight = onDeleteRow ? '32px' : undefined
  const tooMany = useCallback(col => hasTooManyValues(visible, col, getText), [visible])

  // Um total pronto para a tela: o numero no formato da coluna e o que explica-lo
  const describeTotal = (col, agg) => {
    const fn = totals[col]
    const text = formatTotal(totalValue(agg, fn), totalStyles[col], fn)
    const left = agg.bad ? ` — ${agg.bad} ${agg.bad === 1 ? 'célula não é número e ficou' : 'células não são número e ficaram'} de fora` : ''
    return { col, label: TOTAL_SHORT[fn], text: text + (agg.bad ? '*' : ''), title: `${TOTAL_LABEL[fn]} de ${col}: ${text}${left}` }
  }

  // Celulas de uma linha de grupo ou do «Total geral»: o rotulo ocupa colunas
  // sem total; cada total fica na coluna dele, alinhado com os valores.
  const summaryCells = (label, aggs, style) => {
    const cells = []
    for (let i = -1; i < columns.length; i++) { // -1 = a coluna do numero
      if (i === labelFrom) {
        cells.push(<td key="label" colSpan={labelTo - labelFrom + 1} style={{ ...tdStyle, ...style, cursor: 'inherit', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{label}</td>)
        i = labelTo
        continue
      }
      const col = columns[i]
      if (!totals[col]) { cells.push(<td key={i} style={{ ...tdStyle, ...style, cursor: 'inherit' }} />); continue }
      const { text, label: short, title } = describeTotal(col, aggs[col])
      cells.push(
        <td key={i} data-total={col} title={title}
          style={{ ...tdStyle, ...style, cursor: 'inherit', whiteSpace: 'nowrap', textOverflow: 'ellipsis', fontWeight: 500 }}>
          {text} <span style={{ fontSize: '10px', fontWeight: 400, color: 'var(--text-muted)' }}>{short}</span>
        </td>)
    }
    if (onDeleteRow) cells.push(<td key="del" style={{ ...tdStyle, ...style, cursor: 'inherit' }} />)
    return cells
  }

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      {/* Barra fixa (DEC-017, D1): ligar um filtro ou um grupo nao empurra a tabela */}
      <div data-grid-bar style={{
        display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px',
        padding: '6px 10px', borderBottom: '1px solid var(--border)',
        background: 'var(--surface)', flexShrink: 0, fontSize: '12px',
      }}>
        {cards && <ViewSwitch view={view} onView={changeView} />}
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
        <GroupBar levels={levels} suspended={suspended} columns={columns} tooMany={tooMany} onLevels={setLevels}
          onlyTotals={onlyTotals} onOnlyTotals={on => changeGrouping({ onlyTotals: on })}
          onCollapseAll={() => changeGrouping({ collapsed: allKeys(tree) })}
          onExpandAll={() => changeGrouping({ collapsed: [] })} />
        {inCards && (
          <CardBar columns={columns} rows={rows} sorting={sorting} maxSort={MAX_SORT_LEVELS} onSorting={setSorting}
            filters={columnFilters} filterRef={filterBtnRef} filterOpen={!!filterCol} onFilter={openFilter} onCloseFilter={() => closeFilter(false)}
            choices={cardChoices} onChoices={setCardChoices} />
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

      {inCards ? (
        <CardGrid scrollRef={wrapRef} items={items} card={card} toText={toText} maxHeight={maxHeight}
          selectedId={selected?.rowId ?? null} onOpen={onOpenRow}
          onSelect={id => setSelected(id == null ? null : { rowId: id, col: selected?.col ?? columns[0] })}
          isPinnedOut={row => pins.has(row.id) && !passesFilters(row.original)}
          onToggleGroup={toggleGroup} onlyTotals={onlyTotals}
          describeTotals={aggs => totalCols.map(c => describeTotal(c, aggs[c]))}
          grand={totalCols.length ? { count: plural(visible.length), aggs: grand } : null}
          resetKey={filterSig + JSON.stringify([sorting, levels])} />
      ) : (
      <div ref={wrapRef} tabIndex={0} onKeyDown={onGridKeyDown}
        style={{ flex: '1 1 auto', minHeight: 0, overflow: 'auto', outline: 'none', maxHeight }}>
        <table style={{ borderCollapse: 'collapse', tableLayout: 'fixed', width: `${totalWidth}px`, minWidth: '100%', fontSize: '13px' }}>
          <colgroup>
            <col style={{ width: `${numWidth}px` }} />
            {colWidths.map((w, i) => <col key={i} style={{ width: `${w}px` }} />)}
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
            {items.map(item => {
              if (item.kind === 'group') {
                const { node, open } = item
                // Em «So totais» o ultimo nivel nao tem o que abrir
                const leaf = onlyTotals && !node.children
                return (
                  <tr key={'g' + node.key} data-group-row={node.key} data-level={node.level} aria-expanded={leaf ? undefined : open}
                    onClick={leaf ? undefined : e => toggleGroup(node, open, e.altKey)}
                    title={leaf ? undefined : 'Clique recolhe ou abre · Alt+clique: todos deste nível'}
                    style={{ height: rowHeight, borderBottom: '1px solid var(--border)', background: node.level === 0 ? 'var(--gray-light)' : 'var(--bg)', cursor: leaf ? 'default' : 'pointer', userSelect: 'none' }}>
                    {summaryCells(
                      <span style={{ paddingLeft: `${node.level * 18}px` }}>
                        <span style={{ display: 'inline-block', width: '16px', color: 'var(--text-muted)' }}>{leaf ? '' : open ? '▾' : '▸'}</span>
                        <span style={{ color: 'var(--text-muted)' }}>{node.col}: </span>
                        <span style={{ fontWeight: 600, fontStyle: node.value === '' ? 'italic' : 'normal' }}>{valueLabel(node.value)}</span>
                        <span data-group-count style={{ color: 'var(--text-muted)', marginLeft: '8px', fontSize: '12px' }}>{plural(node.count)}</span>
                      </span>, node.aggs)}
                  </tr>
                )
              }
              const { row } = item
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
                          // o «Total geral» preso no pe nao cobre a celula selecionada
                          scrollMarginBottom: totalCols.length ? '36px' : undefined,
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
          {totalCols.length > 0 && (
            <tfoot>
              <tr data-grand-total style={{ height: rowHeight, position: 'sticky', bottom: 0, zIndex: 4 }}>
                {summaryCells(
                  <><span style={{ fontWeight: 600 }}>Total geral</span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: '8px', fontSize: '12px' }}>{plural(visible.length)}</span></>,
                  grand, { background: 'var(--gray-light)', borderTop: '2px solid var(--border)' })}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      )}

      {/* O painel do filtro fica FORA da area que rola (nao recebe o teclado da
          grade) e e desenhado no body, em posicao fixa: nao mexe na geometria
          da tabela (FIX-005). */}
      {filterCol && table.getColumn(filterCol) && (
        <ColumnFilterPopover
          key={filterCol}
          column={table.getColumn(filterCol)}
          anchor={inCards ? filterBtnRef.current : thRefs.current[filterCol]}
          numeric={filterNumeric}
          cond={condOf(filterCol)}
          onChange={cond => setColumnFilter(filterCol, cond)}
          onClose={closeFilter}
          footer={
            <GroupFooter col={filterCol} numeric={filterNumeric} levels={levels} total={totals[filterCol]}
              tooMany={tooMany} onTotal={fn => setTotal(filterCol, fn)}
              onLevels={next => { setLevels(next); closeFilter(true) }} />
          }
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
 * pular de lugar enquanto se clica. Fase 3b: aba «Padroes» (coluna de texto) ou
 * «Faixa» (coluna numerica: ≥ e ≤).
 */
function ColumnFilterPopover({ column, anchor, cond, numeric, onChange, onClose, footer }) {
  const boxRef = useRef(null)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState('values') // 'values' | 'patterns' | 'range'
  const [draft, setDraft] = useState('') // padrao sendo digitado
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
  useOutsideClose(boxRef, '[data-filter-btn]', onClose)

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(true) }
  }

  const mark = { include: '+', exclude: '−', neutral: '' }
  const markColor = { include: 'var(--green)', exclude: 'var(--red)', neutral: 'var(--text-faint)' }

  return createPortal(
    <div ref={boxRef} data-grid-popover role="dialog" aria-label={`Filtro da coluna ${column.id}`} onKeyDown={onKeyDown}
      style={popoverStyle(pos)}>
      <div style={{ padding: '8px 10px 6px', borderBottom: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{column.id}</span>
        <div role="tablist" style={{ display: 'flex', gap: '4px' }}>
          {[['values', 'Valores'], numeric ? ['range', 'Faixa'] : ['patterns', 'Padrões']].map(([k, label]) => (
            <button key={k} role="tab" data-tab={k} aria-selected={tab === k} onClick={() => setTab(k)}
              style={{ ...barBtn, background: tab === k ? 'var(--gray-light)' : 'var(--surface)', fontWeight: tab === k ? 500 : 400 }}>
              {label}
            </button>
          ))}
        </div>
        {tab === 'values' && (
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Buscar valor (sem acento)…" aria-label="Buscar valor"
            style={fieldStyle} />
        )}
      </div>
      {tab === 'patterns' && (
        <PatternsTab cond={cond} draft={draft} setDraft={setDraft} onChange={onChange} />
      )}
      {tab === 'range' && <RangeTab cond={cond} onChange={onChange} />}
      {tab === 'values' && <>
      <div data-filter-list style={{ overflowY: 'auto', flex: 1, minHeight: '84px', padding: '4px 0' }}>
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
      </>}
      {footer}
    </div>,
    document.body,
  )
}

/**
 * Pe do painel da coluna (fase 4): agrupar por ela (ou desfazer) e, em coluna
 * numerica, o total que aparece nas linhas de grupo e no «Total geral».
 */
function GroupFooter({ col, numeric, levels, total, tooMany, onTotal, onLevels }) {
  const grouped = levels.some(l => l.id === col)
  const [blocked] = useState(() => tooMany(col))
  const full = levels.length >= MAX_GROUP_LEVELS
  const why = grouped ? undefined : full ? `Já há ${MAX_GROUP_LEVELS} níveis`
    : blocked ? `Mais de ${MAX_GROUP_VALUES} valores diferentes: filtre antes de agrupar` : undefined
  return (
    <div data-group-footer style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '6px 10px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
      <button data-group-by disabled={!!why} title={why}
        onClick={() => onLevels(grouped ? levels.filter(l => l.id !== col) : [...levels, { id: col, order: 'asc' }])}
        style={{ ...barBtn, alignSelf: 'flex-start', opacity: why ? 0.5 : 1, cursor: why ? 'default' : 'pointer' }}>
        {grouped ? 'Tirar do agrupamento' : 'Agrupar por esta coluna'}
      </button>
      {why && <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{why}</span>}
      {(numeric || total) && (
        <div role="group" aria-label="Total da coluna" style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
          <span style={{ color: 'var(--text-muted)' }}>Total:</span>
          {[['', 'nenhum'], ['sum', 'soma'], ['avg', 'média'], ['min', 'mín'], ['max', 'máx']].map(([k, label]) => (
            <button key={k} data-total-fn={k || 'none'} aria-pressed={(total || '') === k} onClick={() => onTotal(k)}
              style={{ ...barBtn, padding: '3px 5px', background: (total || '') === k ? 'var(--accent-light)' : 'var(--surface)', borderColor: (total || '') === k ? 'var(--accent)' : 'var(--border)' }}>{label}</button>
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * Aba «Padroes» (fase 3b): palavra a palavra, sem acento e sem caixa. Enter (ou
 * «Adicionar») inclui o padrao; cada um anda inclui → exclui → neutro no clique
 * (botao direito para tras); o neutro fica guardado sem filtrar; ✕ tira.
 */
function PatternsTab({ cond, draft, setDraft, onChange }) {
  const pats = cond?.patterns || []
  const add = () => { if (isValidPattern(draft)) { onChange(addPattern(cond, draft)); setDraft('') } }
  const mark = { include: '+', exclude: '−', neutral: '' }
  return (
    <div data-patterns style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '8px 10px', overflowY: 'auto', minHeight: 0 }}>
      <div style={{ display: 'flex', gap: '4px' }}>
        <input autoFocus value={draft} onChange={e => setDraft(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          placeholder="aço · aço* · *terra · *metal*" aria-label="Novo padrão" style={{ ...fieldStyle, flex: 1, minWidth: 0 }} />
        <button onClick={add} disabled={!isValidPattern(draft)} style={barBtn}>Adicionar</button>
      </div>
      {pats.map(p => (
        <div key={p.text} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button data-pattern={p.text} data-state={p.state}
            onClick={() => onChange(cyclePattern(cond, p.text, 1))}
            onContextMenu={e => { e.preventDefault(); onChange(cyclePattern(cond, p.text, -1)) }}
            title="Clique: inclui → exclui → neutro · botão direito: ao contrário"
            style={{
              flex: 1, display: 'flex', gap: '6px', textAlign: 'left', padding: '3px 8px', border: 'none',
              borderRadius: 'var(--radius-sm)', cursor: 'pointer', font: 'inherit', color: 'inherit',
              background: p.state === 'include' ? 'var(--green-light)' : p.state === 'exclude' ? 'var(--red-light)' : 'var(--gray-light)',
            }}>
            <span style={{ width: '10px', fontWeight: 600 }}>{mark[p.state]}</span>
            <span style={{ fontFamily: 'var(--font-mono)', textDecoration: p.state === 'exclude' ? 'line-through' : 'none', opacity: p.state === 'neutral' ? 0.6 : 1 }}>{p.text}</span>
          </button>
          <button onClick={() => onChange(removePattern(cond, p.text))} aria-label={`Tirar o padrão ${p.text}`} title="Tirar este padrão"
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px 6px' }}>✕</button>
        </div>
      ))}
      <div style={{ color: 'var(--text-faint)', fontSize: '11px', lineHeight: 1.5 }}>
        Palavra a palavra, sem acento e sem caixa: <b>aço</b> = a palavra inteira · <b>aço*</b> começa · <b>*terra</b> termina · <b>*metal*</b> contém. Vários termos: todos têm de casar. Neutro fica guardado sem filtrar.
      </div>
    </div>
  )
}

/**
 * Aba «Faixa» (fase 3b, coluna numerica): ≥ e ≤ aplicam na hora. Texto que nao
 * e numero fica no campo com a borda vermelha e nao filtra. Celula vazia nao
 * passa enquanto houver faixa.
 */
function RangeTab({ cond, onChange }) {
  const field = (side, label) => {
    const v = cond?.[side] ?? ''
    const bad = String(v).trim() !== '' && parseNum(v) == null
    return (
      <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ width: '14px', fontWeight: 500 }}>{label}</span>
        <input value={v} data-range={side} onChange={e => onChange(setRange(cond, side, e.target.value))}
          aria-label={side === 'min' ? 'Maior ou igual a' : 'Menor ou igual a'} aria-invalid={bad || undefined}
          title={bad ? 'Não é um número' : undefined} inputMode="decimal"
          style={{ ...fieldStyle, flex: 1, minWidth: 0, borderColor: bad ? 'var(--red)' : 'var(--border)' }} />
      </label>
    )
  }
  return (
    <div data-range-tab style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '8px 10px' }}>
      {field('min', '≥')}
      {field('max', '≤')}
      <div style={{ color: 'var(--text-faint)', fontSize: '11px', lineHeight: 1.5 }}>
        Aceita 10.5, 10,5 e 1.234,56. Célula vazia não passa enquanto houver faixa.
      </div>
    </div>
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

/** Texto do chip: «é Recife, Natal · não é Belém · padrão aço* · sem *metal* · ≥ 10» (ate 3 por lista). */
function describeCond(cond) {
  const list = (vs) => vs.slice(0, 3).map(valueLabel).join(', ') + (vs.length > 3 ? ` +${vs.length - 3}` : '')
  const pats = (state) => (cond.patterns || []).filter(p => p.state === state).map(p => p.text)
  const parts = []
  if (cond.include.length) parts.push(`é ${list(cond.include)}`)
  if (cond.exclude.length) parts.push(`não é ${list(cond.exclude)}`)
  if (pats('include').length) parts.push(`padrão ${list(pats('include'))}`)
  if (pats('exclude').length) parts.push(`sem ${list(pats('exclude'))}`)
  if (parseNum(cond.min) != null) parts.push(`≥ ${String(cond.min).trim()}`)
  if (parseNum(cond.max) != null) parts.push(`≤ ${String(cond.max).trim()}`)
  return parts.join(' · ')
}

/** Ordem/filtro guardados que ainda valem: so colunas que existem no arquivo. */
function keepKnown(list, columns) {
  return Array.isArray(list) ? list.filter(x => columns.includes(x.id)) : []
}

/** Agrupamento guardado, sem as colunas que o arquivo nao tem mais. */
function initGrouping(saved, columns) {
  const levels = keepKnown(saved?.levels, columns)
  return {
    levels,
    totals: Object.fromEntries(Object.entries(saved?.totals || {}).filter(([c]) => columns.includes(c))),
    collapsed: keepCollapsed(saved?.collapsed || [], levels),
    onlyTotals: levels.length > 0 && !!saved?.onlyTotals,
  }
}

/** Texto da celula de uma linha do TanStack (guardado por ele: nao refaz o `toText`). */
function getText(row, col) {
  return row.getValue(col)
}

/** «1 linha», «12 linhas». */
function plural(n) {
  return `${n} ${n === 1 ? 'linha' : 'linhas'}`
}

/**
 * Tamanho, em caracteres, do maior total que a coluna pode mostrar: na soma, a
 * dos valores sem sinal (nenhum grupo passa dela); nos outros, o maior valor.
 */
function widestTotal(texts, fn) {
  let sum = 0, max = 0
  for (const t of texts) { const n = Math.abs(parseNum(t) ?? 0); sum += n; if (n > max) max = n }
  const style = numberStyle(texts)
  const decimals = fn === 'avg' ? Math.max(style.decimals, 2) : style.decimals
  return formatTotal(-(fn === 'sum' ? sum : max), { ...style, decimals, fixed: true }, fn).length
}

/**
 * Onde vai o rotulo da linha de grupo: a primeira sequencia de colunas sem
 * total com largura para ele (-1 = a coluna do numero); nao havendo, a mais larga.
 */
function labelRun(hasTotal, numWidth, widths) {
  let best = [-1, -1], bestW = 0
  let from = -1, w = numWidth
  for (let i = 0; i <= hasTotal.length; i++) {
    if (i < hasTotal.length && !hasTotal[i]) { if (w === 0) from = i; w += widths[i]; continue }
    if (w > bestW) { best = [from, i - 1]; bestW = w }
    if (bestW >= 260) break
    w = 0
  }
  return best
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
const TOTAL_LABEL = { sum: 'Soma', avg: 'Média', min: 'Mínimo', max: 'Máximo' }
const TOTAL_SHORT = { sum: 'soma', avg: 'média', min: 'mín', max: 'máx' }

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
const fieldStyle = {
  padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
  fontSize: '12px', background: 'var(--bg)', color: 'var(--text)', outline: 'none',
}
