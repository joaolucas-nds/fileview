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
