import { useState, useMemo, useEffect, useRef } from 'react'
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
  // Coluna do filtro aberto e numerica? (decide a aba «Faixa» ou «Padroes»)
  const filterNumeric = useMemo(
    () => (filterCol ? isNumericColumn(rows.map(r => toText(r[filterCol]))) : false),
    [filterCol, rows], // eslint-disable-line react-hooks/exhaustive-deps
  )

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
          numeric={filterNumeric}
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
 * pular de lugar enquanto se clica. Fase 3b: aba «Padroes» (coluna de texto) ou
 * «Faixa» (coluna numerica: ≥ e ≤).
 */
function ColumnFilterPopover({ column, anchor, cond, numeric, onChange, onClose }) {
  const boxRef = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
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
      </>}
    </div>,
    document.body,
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
const fieldStyle = {
  padding: '4px 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
  fontSize: '12px', background: 'var(--bg)', color: 'var(--text)', outline: 'none',
}
