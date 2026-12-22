/**
 * Motor de AGRUPAR da grade (fase 4; spec 261202, DEC-017), sem DOM. Trabalha
 * sobre as linhas ja filtradas e ordenadas e sobre o TEXTO da celula (o mesmo
 * do filtro), entao CSV e JSON agrupam igual.
 *
 * Por que nao o `getGroupedRowModel` do TanStack: com 50 mil linhas ele levou
 * 94 ms em 1 nivel e cerca de 1 s em 2 niveis; esta lista, 10 e 50 ms (medido
 * em 2026-12-22, na mesma rodada).
 *
 * Nivel  = { id: coluna, order: 'asc' | 'desc' | 'count' }.
 * Totais = { [coluna]: 'sum' | 'avg' | 'min' | 'max' } (ausente = nenhum).
 * Duas etapas: `buildTree` (le as linhas) e `flatten` (barata): recolher um
 * grupo refaz so a segunda.
 */
import { compareText, parseNum } from './filter'

export const MAX_GROUP_LEVELS = 3
// Coluna com mais valores que isto nao agrupa: viraria uma lista de grupos de 1 linha
export const MAX_GROUP_VALUES = 500

/** Chave de um grupo pelo caminho [[coluna, valor], ...]. JSON: `/` e `=` aparecem em valores. */
export function groupKey(path) {
  return JSON.stringify(path)
}

/** Chaves de todos os grupos que contem a linha, do nivel de cima ao de baixo. */
export function keysOf(textOf, levels) {
  const path = levels.map(l => [l.id, textOf(l.id)])
  return path.map((_, i) => groupKey(path.slice(0, i + 1)))
}

/** A coluna tem mais de `limit` valores diferentes? Para de contar assim que passa. */
export function hasTooManyValues(rows, col, getText, limit = MAX_GROUP_VALUES) {
  const seen = new Set()
  for (const r of rows) {
    seen.add(getText(r, col))
    if (seen.size > limit) return true
  }
  return false
}

const newAgg = () => ({ n: 0, sum: 0, min: Infinity, max: -Infinity, bad: 0 })

/** Soma, extremos e contagem de uma coluna. Vazio nao conta; `bad` = texto que nao e numero. */
export function aggregate(rows, col, getText) {
  const a = newAgg()
  for (const r of rows) {
    const text = getText(r, col)
    const n = parseNum(text)
    if (n == null) { if (text.trim() !== '') a.bad++; continue }
    a.n++; a.sum += n
    if (n < a.min) a.min = n
    if (n > a.max) a.max = n
  }
  return a
}

/** Junta os agregados dos subgrupos: a coluna e lida uma vez so, no nivel de baixo. */
function mergeAggs(list) {
  const a = newAgg()
  for (const b of list) {
    a.n += b.n; a.sum += b.sum; a.bad += b.bad
    if (b.min < a.min) a.min = b.min
    if (b.max > a.max) a.max = b.max
  }
  return a
}

/** Valor do total escolhido, ou null quando nao ha numero nenhum. */
export function totalValue(agg, fn) {
  if (!agg || !agg.n) return null
  return fn === 'sum' ? agg.sum : fn === 'avg' ? agg.sum / agg.n : fn === 'min' ? agg.min : agg.max
}

/**
 * Arvore de grupos: nos { key, level, col, value, count, aggs, children | rows }.
 * A ordem das linhas dentro do grupo e a que chegou (a ordenacao da grade).
 */
export function buildTree(rows, levels, getText, totals = {}) {
  const cols = Object.keys(totals)
  const build = (list, depth, path) => {
    const { id, order } = levels[depth]
    const byValue = new Map()
    for (const r of list) {
      const v = getText(r, id)
      const g = byValue.get(v)
      if (g) g.push(r); else byValue.set(v, [r])
    }
    const nodes = [...byValue].map(([value, members]) => {
      const p = [...path, [id, value]]
      const node = { key: groupKey(p), level: depth, col: id, value, count: members.length, aggs: {} }
      if (depth + 1 < levels.length) {
        node.children = build(members, depth + 1, p)
        for (const c of cols) node.aggs[c] = mergeAggs(node.children.map(k => k.aggs[c]))
      } else {
        node.rows = members
        for (const c of cols) node.aggs[c] = aggregate(members, c, getText)
      }
      return node
    })
    const byText = (a, b) => compareText(a.value, b.value)
    // Por quantidade: maior primeiro; empate, pelo valor
    return nodes.sort(order === 'count' ? (a, b) => b.count - a.count || byText(a, b)
      : order === 'desc' ? (a, b) => byText(b, a) : byText)
  }
  return levels.length && rows.length ? build(rows, 0, []) : []
}

/** Lista plana do que vai para a tela: { kind: 'group', node, open } e { kind: 'row', row }. */
export function flatten(tree, collapsed, onlyTotals = false) {
  const out = []
  const walk = (nodes) => {
    for (const node of nodes) {
      const open = !collapsed.has(node.key)
      out.push({ kind: 'group', node, open })
      if (!open) continue
      if (node.children) walk(node.children)
      else if (!onlyTotals) for (const row of node.rows) out.push({ kind: 'row', row })
    }
  }
  walk(tree)
  return out
}

/** Chaves de todos os grupos; com `level`, so as daquele nivel. */
export function allKeys(tree, level) {
  const out = []
  const walk = (nodes) => {
    for (const n of nodes) {
      if (level === undefined || n.level === level) out.push(n.key)
      if (n.children && (level === undefined || n.level < level)) walk(n.children)
    }
  }
  walk(tree)
  return out
}

/** Recolhidos que ainda fazem sentido com estes niveis: o caminho tem de comecar pelas mesmas colunas. */
export function keepCollapsed(collapsed, levels) {
  return collapsed.filter(k => {
    try { return JSON.parse(k).every(([col], i) => levels[i]?.id === col) } catch { return false }
  })
}

/**
 * Como a coluna escreve numeros, para o total sair igual: virgula ou ponto,
 * separador de milhar, casas decimais. `fixed` = todos com as mesmas casas
 * (dinheiro: 10,50 + 20,50 = 31,00).
 */
export function numberStyle(texts) {
  let comma = false, thousands = false, max = 0, min = Infinity
  for (const raw of texts) {
    const t = raw.trim()
    if (parseNum(t) == null) continue
    const isComma = t.includes(',')
    const pt = isComma || /\.\d{3}\./.test(t)
    if (isComma) comma = true
    if (pt && t.includes('.')) { comma = true; thousands = true }
    const m = isComma ? /,(\d+)$/.exec(t) : pt ? null : /\.(\d+)$/.exec(t)
    const d = m ? m[1].length : 0
    if (d > max) max = d
    if (d < min) min = d
  }
  return { comma, thousands, decimals: Math.min(max, 10), fixed: min === max }
}

/**
 * Total no formato da coluna. A media ganha pelo menos 2 casas; zero a direita
 * sai, menos quando a coluna usa casas fixas.
 */
export function formatTotal(n, style, fn) {
  if (n == null) return '–'
  if (Math.abs(n) >= 1e21) return String(n)
  const digits = fn === 'avg' ? Math.max(style.decimals, 2) : style.decimals
  const keep = style.fixed ? style.decimals : 0
  let [int, dec = ''] = n.toFixed(digits).split('.')
  while (dec.length > keep && dec.endsWith('0')) dec = dec.slice(0, -1)
  if (/^-0$/.test(int) && !/[1-9]/.test(dec)) int = '0'
  if (style.thousands) int = int.replace(/\B(?=(\d{3})+$)/g, '.')
  return dec ? int + (style.comma ? ',' : '.') + dec : int
}
