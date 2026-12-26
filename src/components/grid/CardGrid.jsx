import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { valueLabel } from './filter'
import { cardText, imageUrl, moveCard } from './card'

// Cards desenhados por vez: um card tem muito mais pecas que uma linha da tabela
const PAGE = 200
// Distancia do fim, em px, em que os proximos cards sao desenhados
const AHEAD = 800

/**
 * Vista de cards da grade (fase 5b, DEC-020): so o DESENHO e as setas. Filtro,
 * ordem, grupos e totais chegam prontos do DataGrid em `items`, a mesma lista
 * da tabela. Um clique abre o registro completo, e e la que se edita (D5): aqui
 * nenhuma tecla altera valor.
 *
 * @param {object}   scrollRef   ref da area que rola (o DataGrid devolve o foco a ela)
 * @param {object[]} items       { kind: 'group', node, open } | { kind: 'row', row }
 * @param {{title:string, fields:string[], image:?string}} card  ver resolveCard
 * @param {(value:any) => string} toText   texto inteiro do valor (aparece ao passar o mouse)
 * @param {?string}  selectedId  card selecionado (indice ORIGINAL do registro, como texto)
 * @param {(id:?string) => void} onSelect
 * @param {(rowIdx:number) => void} onOpen  recebe o indice ORIGINAL (FIX-002)
 * @param {(row:object) => boolean} isPinnedOut  registro a vista que nao passa nos filtros
 * @param {(node:object, open:boolean, wholeLevel:boolean) => void} onToggleGroup
 * @param {boolean}  onlyTotals
 * @param {(aggs:object) => {col:string, label:string, text:string, title:string}[]} describeTotals
 * @param {?{count:string, aggs:object}} grand  «Total geral»; null sem total escolhido
 * @param {string}   resetKey    mudou (filtro, busca, ordem, niveis) → volta ao comeco
 * @param {string}   [maxHeight]
 */
export default function CardGrid({
  scrollRef, items, card, toText, selectedId, onSelect, onOpen, isPinnedOut,
  onToggleGroup, onlyTotals, describeTotals, grand, resetKey, maxHeight,
}) {
  const [limit, setLimit] = useState(PAGE)
  const gridRef = useRef(null)

  // Mais cards quando o fim do que ja foi desenhado se aproxima
  const grow = () => {
    const el = scrollRef.current
    if (!el?.clientHeight || limit >= items.length) return
    if (el.scrollTop + el.clientHeight > el.scrollHeight - AHEAD) setLimit(n => n + PAGE)
  }
  // Tambem fora da rolagem: tela alta, ou grupo recolhido que encurtou a lista
  useEffect(grow)

  // Outro recorte dos registros: comeca de cima, com uma pagina so
  const firstRef = useRef(true)
  useLayoutEffect(() => {
    if (firstRef.current) { firstRef.current = false; return }
    setLimit(PAGE)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [resetKey]) // eslint-disable-line react-hooks/exhaustive-deps

  // Traz o card selecionado para a tela UMA vez por selecao (senao rolar, que
  // desenha mais cards, puxaria a tela de volta). Se ele ainda nao foi
  // desenhado, desenha ate ele primeiro.
  const pendingRef = useRef(false)
  useLayoutEffect(() => { pendingRef.current = selectedId != null }, [selectedId])
  useEffect(() => {
    if (!pendingRef.current) return
    const at = items.findIndex(i => i.kind === 'row' && i.row.id === selectedId)
    if (at === -1) { pendingRef.current = false; return }
    if (at >= limit) { setLimit(Math.ceil((at + 1) / PAGE) * PAGE); return }
    pendingRef.current = false
    gridRef.current?.querySelector(`[data-card="${selectedId}"]`)?.scrollIntoView?.({ block: 'nearest' })
  })

  const onKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    // Selecionado escondido por filtro ou grupo recolhido nao recebe tecla
    const sel = items.some(i => i.kind === 'row' && i.row.id === selectedId) ? selectedId : null
    if (e.key.startsWith('Arrow') || (e.key === 'Enter' && sel == null)) {
      e.preventDefault()
      const next = sel == null ? items.find(i => i.kind === 'row')?.row.id : moveCard(items, sel, e.key, perRow(gridRef.current))
      if (next != null) onSelect(next)
    } else if (e.key === 'Enter') { e.preventDefault(); onOpen(Number(sel)) }
    else if (e.key === 'Escape' && sel != null) { e.preventDefault(); onSelect(null) }
  }

  // O card e memorizado: estas funcoes nao podem mudar a cada desenho
  const actRef = useRef(null)
  actRef.current = (id) => { onSelect(id); onOpen(Number(id)) }
  const [open] = useState(() => id => actRef.current(id))

  return (
    <div ref={scrollRef} tabIndex={0} onKeyDown={onKeyDown} onScroll={grow} data-card-scroll
      style={{ flex: '1 1 auto', minHeight: 0, overflow: 'auto', outline: 'none', maxHeight, background: 'var(--bg)' }}>
      <div ref={gridRef} data-card-grid style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(240px, 100%), 1fr))', gap: '10px', padding: '10px',
      }}>
        {items.slice(0, limit).map(item => (item.kind === 'group'
          ? <GroupHeader key={'g' + item.node.key} {...item} onlyTotals={onlyTotals} onToggle={onToggleGroup}
              totals={describeTotals(item.node.aggs)} />
          : <Card key={item.row.id} id={item.row.id} record={item.row.original} card={card} toText={toText}
              selected={item.row.id === selectedId} pinnedOut={isPinnedOut(item.row)} margin={grand ? 44 : 10} onOpen={open} />
        ))}
        {items.length === 0 && (
          <div style={{ gridColumn: '1 / -1', padding: '14px', color: 'var(--text-faint)', fontSize: '12px' }}>Nenhum registro passa nos filtros.</div>
        )}
      </div>
      {grand && (
        <div data-grand-total style={{
          ...summaryStyle, position: 'sticky', bottom: 0, zIndex: 2, padding: '6px 20px',
          background: 'var(--gray-light)', borderTop: '2px solid var(--border)',
        }}>
          <span style={{ fontWeight: 600 }}>Total geral</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{grand.count}</span>
          <Totals list={describeTotals(grand.aggs)} />
        </div>
      )}
    </div>
  )
}

/** Um registro. Campo vazio nao aparece; texto longo corta em 2 linhas e sai inteiro ao passar o mouse. */
const Card = memo(function Card({ id, record, card, toText, selected, pinnedOut, margin, onOpen }) {
  const title = cardText(record[card.title])
  const src = card.image ? imageUrl(record[card.image]) : null
  const click = () => {
    // Arrastar para selecionar um texto do card nao e um clique
    if (String(window.getSelection?.() ?? '')) return
    onOpen(id)
  }
  return (
    <div data-card={id} aria-current={selected || undefined} onClick={click}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
      style={{
        minWidth: 0, overflow: 'hidden', cursor: 'pointer', scrollMarginTop: '10px', scrollMarginBottom: `${margin}px`,
        background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
        boxShadow: selected ? '0 0 0 2px var(--accent)' : 'none',
      }}>
      {src && <CardImage key={src} src={src} />}
      <div style={{ padding: '9px 12px 11px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
          <span data-card-title title={toText(record[card.title])}
            style={{ ...clamp, flex: 1, minWidth: 0, fontSize: '13px', fontWeight: 600, fontStyle: title ? 'normal' : 'italic' }}>
            {valueLabel(title)}
          </span>
          {pinnedOut && (
            <span data-pinned
              title="Este registro não passa nos filtros: fica à vista porque foi editado, até um filtro ou a busca mudar"
              style={{ alignSelf: 'center', flexShrink: 0, width: '6px', height: '6px', borderRadius: '50%', background: 'var(--amber)' }} />
          )}
          <span style={{ flexShrink: 0, color: 'var(--text-faint)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{Number(id) + 1}</span>
        </div>
        {card.fields.map(f => {
          const text = cardText(record[f])
          return text === '' ? null : (
            <div key={f} data-card-field={f} style={{ display: 'flex', gap: '8px', marginTop: '5px', fontSize: '12px', lineHeight: 1.4 }}>
              <span title={f} style={{ width: '76px', flexShrink: 0, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f}</span>
              <span title={toText(record[f])} style={{ ...clamp, flex: 1, minWidth: 0 }}>{text}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
})

/** Imagem do card: sem dizer ao site de onde veio o pedido; a que nao carrega some, sem deixar buraco. */
function CardImage({ src }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" draggable={false} onError={() => setFailed(true)}
      style={{ display: 'block', width: '100%', height: '140px', objectFit: 'cover', background: 'var(--gray-light)' }} />
  )
}

/** Linha de grupo: atravessa a tela, com a contagem e os totais. Mesmos gestos da tabela. */
function GroupHeader({ node, open, onlyTotals, onToggle, totals }) {
  const leaf = onlyTotals && !node.children // em «So totais» o ultimo nivel nao tem o que abrir
  return (
    <div data-group-row={node.key} data-level={node.level} aria-expanded={leaf ? undefined : open}
      onClick={leaf ? undefined : e => onToggle(node, open, e.altKey)}
      title={leaf ? undefined : 'Clique recolhe ou abre · Alt+clique: todos deste nível'}
      style={{
        ...summaryStyle, gridColumn: '1 / -1', padding: '6px 10px', marginLeft: `${node.level * 18}px`,
        background: node.level === 0 ? 'var(--gray-light)' : 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)', cursor: leaf ? 'default' : 'pointer', userSelect: 'none',
      }}>
      <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
        <span style={{ display: 'inline-block', width: '16px', color: 'var(--text-muted)' }}>{leaf ? '' : open ? '▾' : '▸'}</span>
        <span style={{ color: 'var(--text-muted)' }}>{node.col}: </span>
        <span style={{ fontWeight: 600, fontStyle: node.value === '' ? 'italic' : 'normal' }}>{valueLabel(node.value)}</span>
      </span>
      <span data-group-count style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{node.count} {node.count === 1 ? 'linha' : 'linhas'}</span>
      <Totals list={totals} />
    </div>
  )
}

/** Sem coluna para alinhar, cada total diz de qual campo e: «soma de valor 35». */
function Totals({ list }) {
  return list.map(t => (
    <span key={t.col} data-total={t.col} title={t.title} style={{ fontSize: '12px' }}>
      <span style={{ color: 'var(--text-muted)' }}>{t.label} de {t.col}</span> <span style={{ fontWeight: 600 }}>{t.text}</span>
    </span>
  ))
}

/** Quantos cards cabem por fileira agora: o navegador devolve as colunas ja em px. */
function perRow(el) {
  const cols = el ? getComputedStyle(el).gridTemplateColumns : ''
  return /^[\d.]+px/.test(cols) ? cols.split(' ').length : 1
}

const clamp = {
  display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflow: 'hidden', overflowWrap: 'anywhere',
}
const summaryStyle = { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: '14px', rowGap: '2px', fontSize: '13px' }
