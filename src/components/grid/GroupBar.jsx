import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MAX_GROUP_LEVELS, MAX_GROUP_VALUES } from './group'
import { barBtn, placePopover, popoverStyle, useOutsideClose } from './ui'

const ORDERS = [
  ['asc', '↑', 'Valor crescente'],
  ['desc', '↓', 'Valor decrescente'],
  ['count', 'nº', 'Mais linhas primeiro'],
]

/**
 * Trecho «Agrupar:» da barra da grade (D1 da DEC-017): sempre a vista, para a
 * tabela nao pular ao ligar o primeiro grupo. Uma pilula por nivel (clique
 * troca a coluna ou a ordem, ✕ tira) e «+» para o proximo.
 *
 * @param {{id:string, order:string}[]} levels
 * @param {string[]} suspended  colunas desligadas por terem valores demais agora
 * @param {string[]} columns
 * @param {(col:string) => boolean} tooMany  a coluna tem valores demais para agrupar?
 * @param {(levels:object[]) => void} onLevels
 * @param {boolean} onlyTotals
 * @param {(on:boolean) => void} onOnlyTotals
 * @param {() => void} onCollapseAll
 * @param {() => void} onExpandAll
 */
export default function GroupBar({
  levels, suspended, columns, tooMany, onLevels, onlyTotals, onOnlyTotals, onCollapseAll, onExpandAll,
}) {
  const [menu, setMenu] = useState(null) // { index, anchor }: nivel sendo trocado; index = levels.length e o «+»
  const toggle = (index, e) => {
    const anchor = e.currentTarget
    setMenu(m => (m?.index === index ? null : { index, anchor }))
  }
  const remove = (i) => { setMenu(null); onLevels(levels.filter((_, j) => j !== i)) }

  return (
    <div data-group-bar style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
      <span style={{ color: 'var(--text-muted)' }}>Agrupar:</span>
      {levels.map((l, i) => {
        const off = suspended.includes(l.id)
        const [, mark, label] = ORDERS.find(o => o[0] === l.order) || ORDERS[0]
        return (
          <span key={l.id} data-pill={l.id} style={{
            display: 'inline-flex', alignItems: 'center', maxWidth: '240px', fontSize: '11px', borderRadius: '12px',
            border: `1px solid ${off ? 'var(--amber)' : 'var(--border-strong)'}`,
            background: off ? 'var(--amber-light)' : 'var(--gray-light)',
          }}>
            <button data-group-menu-btn onClick={e => toggle(i, e)}
              title={off ? `Nível desligado: mais de ${MAX_GROUP_VALUES} valores diferentes com os filtros atuais` : `Nível ${i + 1}: ${l.id} — ${label.toLowerCase()}. Clique troca`}
              style={{ ...pillBtn, padding: '2px 4px 2px 9px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: off ? 'line-through' : 'none' }}>
              {l.id} {mark}
            </button>
            <button onClick={() => remove(i)} aria-label={`Tirar o nível ${l.id}`} title="Tirar este nível"
              style={{ ...pillBtn, padding: '2px 8px 2px 2px', color: 'var(--text-muted)' }}>✕</button>
          </span>
        )
      })}
      <button data-group-menu-btn data-group-add onClick={e => toggle(levels.length, e)}
        disabled={levels.length >= MAX_GROUP_LEVELS || levels.length >= columns.length}
        title={levels.length >= MAX_GROUP_LEVELS ? `No máximo ${MAX_GROUP_LEVELS} níveis` : 'Agrupar por mais uma coluna'}
        aria-label="Acrescentar nível de grupo"
        style={{ ...barBtn, opacity: levels.length >= MAX_GROUP_LEVELS ? 0.4 : 1 }}>+</button>
      {levels.length > 0 && <>
        <button onClick={() => onOnlyTotals(!onlyTotals)} aria-pressed={onlyTotals}
          title="Esconde as linhas de dados e deixa só os grupos"
          style={{ ...barBtn, ...(onlyTotals ? { background: 'var(--accent-light)', borderColor: 'var(--accent)' } : {}) }}>Só totais</button>
        <button onClick={onCollapseAll} style={barBtn}>Recolher tudo</button>
        <button onClick={onExpandAll} style={barBtn}>Expandir tudo</button>
      </>}
      {menu && (
        <GroupMenu key={menu.index} {...menu} levels={levels} columns={columns} tooMany={tooMany}
          onLevels={next => { onLevels(next); setMenu(null) }} onClose={() => setMenu(null)} />
      )}
    </div>
  )
}

/** Painel de um nivel: a ordem dos grupos (nivel que ja existe) e a coluna. */
function GroupMenu({ index, anchor, levels, columns, tooMany, onLevels, onClose }) {
  const boxRef = useRef(null)
  const [pos] = useState(() => placePopover(anchor))
  // Contado uma vez, ao abrir: le ate 500 valores por coluna
  const [blocked] = useState(() => new Set(columns.filter(tooMany)))
  useOutsideClose(boxRef, '[data-group-menu-btn]', onClose)
  const current = levels[index]
  const put = (level) => { const next = [...levels]; next[index] = level; onLevels(next) }
  const free = columns.filter(c => c === current?.id || !levels.some(l => l.id === c))

  return createPortal(
    <div ref={boxRef} data-group-menu role="dialog" aria-label={current ? `Nível de grupo ${current.id}` : 'Novo nível de grupo'}
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); anchor?.focus?.() } }}
      style={{ ...popoverStyle(pos), padding: '6px 0' }}>
      {current && <>
        <div style={menuTitle}>Ordem dos grupos</div>
        {ORDERS.map(([k, mark, label]) => (
          <button key={k} data-group-order={k} aria-pressed={current.order === k} onClick={() => put({ ...current, order: k })}
            style={{ ...menuItem, fontWeight: current.order === k ? 600 : 400 }}>
            <span style={{ display: 'inline-block', width: '20px' }}>{mark}</span>{label}
          </button>
        ))}
      </>}
      <div style={menuTitle}>{current ? 'Trocar a coluna' : 'Agrupar por'}</div>
      {free.map((c, i) => {
        const off = blocked.has(c) && c !== current?.id
        return (
          <button key={c} data-group-col={c} disabled={off} autoFocus={i === 0}
            title={off ? `Mais de ${MAX_GROUP_VALUES} valores diferentes: filtre antes de agrupar` : c}
            onClick={() => put({ order: 'asc', ...current, id: c })}
            style={{ ...menuItem, fontWeight: c === current?.id ? 600 : 400, opacity: off ? 0.45 : 1, cursor: off ? 'default' : 'pointer' }}>
            {c}{off && <span style={{ fontSize: '11px' }}> — mais de {MAX_GROUP_VALUES} valores</span>}
          </button>
        )
      })}
    </div>,
    document.body,
  )
}

const pillBtn = { border: 'none', background: 'transparent', font: 'inherit', color: 'inherit', cursor: 'pointer' }
const menuTitle = { padding: '4px 12px 2px', fontSize: '11px', color: 'var(--text-muted)' }
const menuItem = {
  display: 'block', width: '100%', textAlign: 'left', padding: '4px 12px', border: 'none', background: 'transparent',
  font: 'inherit', color: 'inherit', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0,
}
