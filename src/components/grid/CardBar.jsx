import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { isActive } from './filter'
import { imageUrl, resolveCard, NO_CARD_CHOICES } from './card'
import { barBtn, placePopover, popoverStyle, useOutsideClose } from './ui'

/** «Tabela | Cards»: os mesmos registros, vistos de outro jeito (DEC-020, D2). */
export function ViewSwitch({ view, onView }) {
  return (
    <div role="group" aria-label="Vista" style={{ display: 'inline-flex' }}>
      {[['table', 'Tabela'], ['cards', 'Cards']].map(([k, label], i) => (
        <button key={k} data-view={k} aria-pressed={view === k} onClick={() => onView(k)}
          style={{
            ...barBtn, borderRadius: i ? '0 var(--radius-sm) var(--radius-sm) 0' : 'var(--radius-sm) 0 0 var(--radius-sm)',
            marginLeft: i ? '-1px' : 0, background: view === k ? 'var(--accent-light)' : 'var(--surface)', fontWeight: view === k ? 600 : 400,
          }}>{label}</button>
      ))}
    </div>
  )
}

/**
 * O que os cards precisam na barra por nao terem cabecalho de coluna:
 * «Ordenar:», «Filtrar ▾» (abre o MESMO painel do ▾ da tabela) e «Campos ▾».
 *
 * @param {string[]} columns
 * @param {object[]} rows
 * @param {{id:string, desc:boolean}[]} sorting
 * @param {number}   maxSort
 * @param {(sorting:object[]) => void} onSorting
 * @param {object[]} filters      condicoes por coluna (para destacar as ligadas)
 * @param {object}   filterRef    ref do botao «Filtrar»: ancora do painel do filtro
 * @param {boolean}  filterOpen
 * @param {(col:string) => void} onFilter
 * @param {() => void} onCloseFilter
 * @param {object}   choices      escolhas do dono (grid/card.js)
 * @param {(choices:object) => void} onChoices
 */
export function CardBar({
  columns, rows, sorting, maxSort, onSorting, filters, filterRef, filterOpen, onFilter, onCloseFilter, choices, onChoices,
}) {
  const [menu, setMenu] = useState(null) // { kind: 'sort' | 'filter' | 'fields', index?, anchor }
  const close = () => setMenu(null)
  const toggle = (kind, index, e) => {
    const anchor = e.currentTarget
    setMenu(m => (m?.kind === kind && m.index === index ? null : { kind, index, anchor }))
  }
  const full = sorting.length >= maxSort || sorting.length >= columns.length
  const current = menu?.kind === 'sort' ? sorting[menu.index] : null
  const putSort = (level) => { const next = [...sorting]; next[menu.index] = level; onSorting(next); close() }

  return <>
    <div data-sort-bar style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
      <span style={{ color: 'var(--text-muted)' }}>Ordenar:</span>
      {sorting.map((s, i) => (
        <span key={s.id} data-sort-pill={s.id} style={{
          display: 'inline-flex', alignItems: 'center', maxWidth: '240px', fontSize: '11px', borderRadius: '12px',
          border: '1px solid var(--border-strong)', background: 'var(--gray-light)',
        }}>
          <button data-card-menu-btn onClick={e => toggle('sort', i, e)} title={`Nível ${i + 1}: ${s.id} — ${s.desc ? 'decrescente' : 'crescente'}. Clique troca`}
            style={{ ...plain, padding: '2px 4px 2px 9px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.id} {s.desc ? '↓' : '↑'}</button>
          <button onClick={() => { close(); onSorting(sorting.filter((_, j) => j !== i)) }} aria-label={`Tirar a ordem por ${s.id}`} title="Tirar este nível"
            style={{ ...plain, padding: '2px 8px 2px 2px', color: 'var(--text-muted)' }}>✕</button>
        </span>
      ))}
      <button data-card-menu-btn data-sort-add disabled={full} onClick={e => toggle('sort', sorting.length, e)}
        title={full ? `No máximo ${maxSort} níveis` : 'Ordenar por mais um campo'} aria-label="Acrescentar nível de ordem"
        style={{ ...barBtn, opacity: full ? 0.4 : 1 }}>+</button>
    </div>
    {/* `data-filter-btn` vazio: o painel do filtro nao se fecha sozinho no clique deste botao */}
    <button ref={filterRef} data-card-menu-btn data-filter-btn="" onClick={e => { if (filterOpen) onCloseFilter(); else toggle('filter', undefined, e) }}
      style={barBtn}>Filtrar ▾</button>
    <button data-card-menu-btn data-fields-btn onClick={e => toggle('fields', undefined, e)}
      title="Título, imagem e campos que aparecem no card" style={barBtn}>Campos ▾</button>

    {menu && (
      <Menu key={menu.kind + menu.index} anchor={menu.anchor} onClose={close}
        label={menu.kind === 'sort' ? 'Ordem dos cards' : menu.kind === 'filter' ? 'Filtrar por' : 'Campos do card'}>
        {menu.kind === 'sort' && <>
          {current && <>
            <div style={menuTitle}>Ordem</div>
            {[[false, '↑', 'Crescente'], [true, '↓', 'Decrescente']].map(([desc, mark, label]) => (
              <button key={mark} data-sort-dir={desc ? 'desc' : 'asc'} aria-pressed={current.desc === desc} onClick={() => putSort({ ...current, desc })}
                style={{ ...menuItem, fontWeight: current.desc === desc ? 600 : 400 }}><span style={{ display: 'inline-block', width: '20px' }}>{mark}</span>{label}</button>
            ))}
          </>}
          <div style={menuTitle}>{current ? 'Trocar o campo' : 'Ordenar por'}</div>
          {columns.filter(c => c === current?.id || !sorting.some(s => s.id === c)).map((c, i) => (
            <button key={c} data-sort-col={c} autoFocus={i === 0} title={c} onClick={() => putSort({ desc: false, ...current, id: c })}
              style={{ ...menuItem, fontWeight: c === current?.id ? 600 : 400 }}>{c}</button>
          ))}
        </>}
        {menu.kind === 'filter' && <>
          <div style={menuTitle}>Filtrar por</div>
          {columns.map((c, i) => {
            const on = filters.some(f => f.id === c && isActive(f.value))
            return (
              <button key={c} data-filter-col={c} autoFocus={i === 0} title={c} onClick={() => { close(); onFilter(c) }}
                style={{ ...menuItem, fontWeight: on ? 600 : 400, color: on ? 'var(--accent)' : 'inherit' }}>{c}</button>
            )
          })}
        </>}
        {menu.kind === 'fields' && <FieldsMenu columns={columns} rows={rows} choices={choices} onChoices={onChoices} />}
      </Menu>
    )}
  </>
}

/** Moldura dos menus da barra: Esc fecha e devolve o foco ao botao; clique fora fecha. */
function Menu({ anchor, label, onClose, children }) {
  const boxRef = useRef(null)
  const [pos] = useState(() => placePopover(anchor))
  useOutsideClose(boxRef, '[data-card-menu-btn]', onClose)
  return createPortal(
    <div ref={boxRef} data-card-menu role="dialog" aria-label={label}
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); anchor?.focus?.() } }}
      style={{ ...popoverStyle(pos), padding: '6px 0' }}>{children}</div>,
    document.body,
  )
}

/** «Campos ▾» (D3 e D4): titulo, imagem e o que aparece no corpo. Aplica na hora e fica aberto. */
function FieldsMenu({ columns, rows, choices, onChoices }) {
  const card = resolveCard(choices, columns, rows)
  const auto = resolveCard({ ...choices, title: null }, columns, rows).title
  // So campos com algum endereco de imagem; contado uma vez, ao abrir
  const [withImage] = useState(() => columns.filter(c => rows.some(r => imageUrl(r[c]))))
  const flip = (c) => onChoices({
    ...choices, fields: card.fields.includes(c) ? card.fields.filter(f => f !== c) : [...card.fields, c],
  })
  return <>
    <label style={row}>
      <span style={rowLabel}>Título</span>
      <select data-card-title-select autoFocus value={choices.title ?? ''} style={select}
        onChange={e => onChoices({ ...choices, title: e.target.value === '' ? null : e.target.value })}>
        <option value="">automático ({auto})</option>
        {columns.filter(c => c !== '').map(c => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
    <label style={row}>
      <span style={rowLabel}>Imagem</span>
      <select data-card-image-select value={choices.image ?? ''} disabled={!withImage.length} style={select}
        onChange={e => onChoices({ ...choices, image: e.target.value === '' ? null : e.target.value })}>
        <option value="">nenhuma</option>
        {withImage.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
    </label>
    <div style={{ ...hint, padding: '0 12px 6px' }}>
      {withImage.length ? 'Mostrar a imagem avisa o site dela que o arquivo foi aberto.' : 'Nenhum campo tem endereço de imagem.'}
    </div>
    <div style={{ ...menuTitle, borderTop: '1px solid var(--border)', paddingTop: '8px' }}>Aparecem no card</div>
    {columns.filter(c => c !== card.title).map(c => (
      <label key={c} title={c} style={{ ...menuItem, display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input type="checkbox" data-card-field-check={c} checked={card.fields.includes(c)} onChange={() => flip(c)} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{c}</span>
      </label>
    ))}
    <div style={{ display: 'flex', gap: '4px', padding: '6px 12px 2px' }}>
      <button data-card-all onClick={() => onChoices({ ...choices, fields: [...columns] })} style={barBtn}>Todos</button>
      <button data-card-auto onClick={() => onChoices(NO_CARD_CHOICES)} title="Título e campos automáticos, sem imagem" style={barBtn}>Voltar ao automático</button>
    </div>
  </>
}

const plain = { border: 'none', background: 'transparent', font: 'inherit', color: 'inherit', cursor: 'pointer' }
const menuTitle = { padding: '4px 12px 2px', fontSize: '11px', color: 'var(--text-muted)' }
const menuItem = {
  display: 'block', width: '100%', textAlign: 'left', padding: '4px 12px', border: 'none', background: 'transparent', boxSizing: 'border-box',
  font: 'inherit', color: 'inherit', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0,
}
const row = { display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 12px' }
const rowLabel = { width: '48px', flexShrink: 0, color: 'var(--text-muted)' }
const select = {
  flex: 1, minWidth: 0, padding: '3px 4px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
  fontSize: '12px', fontFamily: 'var(--font-ui)', background: 'var(--bg)', color: 'var(--text)',
}
const hint = { fontSize: '11px', color: 'var(--text-faint)', lineHeight: 1.4 }
