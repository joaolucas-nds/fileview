/**
 * Motor de filtro UNICO da grade (DEC-015; spec 261130, fase 3). Toda condicao
 * trabalha sobre o TEXTO da celula (o `toText` da grade), entao o CSV e o JSON
 * filtram igual. Fase 3a: valores (incluir/excluir). Fase 3b: padroes palavra
 * a palavra e faixa numerica — AQUI, nunca num segundo motor em outro lugar
 * (analise 261117, M8: motores paralelos divergem).
 *
 * Condicao de uma coluna: { type: 'set', include: string[], exclude: string[],
 *   patterns?: { text: string, state: 'include'|'exclude'|'neutral' }[],
 *   min?: string, max?: string }.
 * Entre colunas vale E. Dentro da coluna: o que esta EXCLUIDO (valor ou padrao)
 * sai sempre; havendo algo INCLUIDO (valor ou padrao), so passa o que casa com
 * um deles (OU); a faixa (min/max) vale por cima de tudo (E) e celula vazia
 * nao passa nela. Padrao neutro fica guardado sem filtrar.
 */

/** Texto sem acento e em minusculas: «São Paulo» e «sao paulo» comparam iguais. */
export function fold(s) {
  return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** A condicao filtra alguma coisa? So a ativa vira chip e destaca o ▾. */
export function isActive(cond) {
  if (!cond || cond.type !== 'set') return false
  return cond.include.length > 0 || cond.exclude.length > 0 ||
    (cond.patterns || []).some(p => p.state !== 'neutral') || hasRange(cond)
}

/**
 * A condicao guarda alguma coisa? Diferente de `isActive`: padrao neutro e faixa
 * com texto invalido ficam guardados (o dono volta a eles) sem filtrar.
 */
export function isEmpty(cond) {
  if (!cond || cond.type !== 'set') return true
  return !cond.include.length && !cond.exclude.length && !(cond.patterns || []).length &&
    !String(cond.min ?? '').trim() && !String(cond.max ?? '').trim()
}

/** Ha faixa valida (≥ ou ≤ com numero)? */
export function hasRange(cond) {
  return parseNum(cond?.min) != null || parseNum(cond?.max) != null
}

// Cada condicao e compilada uma vez (conjuntos, padroes, faixa): a mesma
// condicao e consultada linha a linha (50 mil vezes no teste-50k).
const compiledCache = new WeakMap()
function compiledOf(cond) {
  let c = compiledCache.get(cond)
  if (!c) {
    const pats = cond.patterns || []
    c = {
      inc: new Set(cond.include), exc: new Set(cond.exclude),
      pinc: pats.filter(p => p.state === 'include').map(p => compilePattern(p.text)),
      pexc: pats.filter(p => p.state === 'exclude').map(p => compilePattern(p.text)),
      min: parseNum(cond.min), max: parseNum(cond.max),
    }
    compiledCache.set(cond, c)
  }
  return c
}

/** O texto da celula passa na condicao? Condicao ausente ou inativa deixa passar. */
export function passes(cond, text) {
  if (!isActive(cond)) return true
  const c = compiledOf(cond)
  if (c.exc.has(text)) return false
  if (c.pexc.length && c.pexc.some(m => m(text))) return false
  if (c.min != null || c.max != null) {
    const n = parseNum(text)
    if (n == null) return false
    if (c.min != null && n < c.min) return false
    if (c.max != null && n > c.max) return false
  }
  if (c.inc.size || c.pinc.length) return c.inc.has(text) || c.pinc.some(m => m(text))
  return true
}

/** Estado de um valor na condicao: 'include', 'exclude' ou 'neutral'. */
export function stateOf(cond, value) {
  if (!cond || cond.type !== 'set') return 'neutral'
  if (compiledOf(cond).inc.has(value)) return 'include'
  if (compiledOf(cond).exc.has(value)) return 'exclude'
  return 'neutral'
}

/** Poe os valores no estado pedido e devolve uma condicao NOVA (nunca muda a recebida). */
export function setState(cond, values, state) {
  const base = baseOf(cond)
  const vs = new Set(values)
  const include = base.include.filter(v => !vs.has(v))
  const exclude = base.exclude.filter(v => !vs.has(v))
  if (state === 'include') include.push(...values)
  if (state === 'exclude') exclude.push(...values)
  return { ...base, include, exclude }
}

/** Condicao de partida: a recebida, ou uma vazia (padroes e faixa inclusos). */
function baseOf(cond) {
  return cond && cond.type === 'set' ? cond : { type: 'set', include: [], exclude: [], patterns: [], min: '', max: '' }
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

// ─── Padroes palavra a palavra (fase 3b) ─────────────────────────────────────
// `aço` = a palavra inteira · `aço*` = comeca · `*terra` = termina · `*metal*` =
// contem. Sem acento e sem caixa. Varios termos («porto aleg*») = todos tem de
// casar, cada um com alguma palavra da celula.

/** Palavras de um texto, sem acento e sem caixa (separa em tudo que nao e letra ou numero). */
function wordsOf(text) {
  return fold(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
}

/** Termos de um padrao; vazio se o padrao nao tem letra nem numero. */
function termsOf(pattern) {
  return fold(pattern).trim().split(/\s+/).map(t => ({
    start: t.startsWith('*'), end: t.length > 1 && t.endsWith('*'),
    core: t.replace(/^\*+|\*+$/g, ''),
  })).filter(t => t.core)
}

/** O padrao serve (tem algum termo)? Padrao so de `*` nao entra. */
export function isValidPattern(pattern) {
  return termsOf(pattern).length > 0
}

/** Compila um padrao num teste `texto => boolean`. */
function compilePattern(pattern) {
  const terms = termsOf(pattern)
  const hit = (t, w) => t.start && t.end ? w.includes(t.core)
    : t.start ? w.endsWith(t.core) : t.end ? w.startsWith(t.core) : w === t.core
  return (text) => {
    if (!terms.length) return false
    const words = wordsOf(text)
    return terms.every(t => words.some(w => hit(t, w)))
  }
}

/** O texto casa com o padrao? (para testes e para quem quiser fora da condicao) */
export function matchPattern(pattern, text) {
  return compilePattern(pattern)(text)
}

/** Acrescenta um padrao (ja incluido); se ele ja existe, volta a incluir. */
export function addPattern(cond, pattern) {
  const base = baseOf(cond)
  const text = pattern.trim()
  if (!isValidPattern(text)) return base
  const pats = (base.patterns || []).filter(p => p.text !== text)
  return { ...base, patterns: [...pats, { text, state: 'include' }] }
}

/** Proximo estado de um padrao: clique para frente, botao direito para tras. */
export function cyclePattern(cond, pattern, dir = 1) {
  const base = baseOf(cond)
  return {
    ...base,
    patterns: (base.patterns || []).map(p => p.text !== pattern ? p
      : { ...p, state: CYCLE[(CYCLE.indexOf(p.state) + dir + CYCLE.length) % CYCLE.length] }),
  }
}

/** Tira um padrao da condicao. */
export function removePattern(cond, pattern) {
  const base = baseOf(cond)
  return { ...base, patterns: (base.patterns || []).filter(p => p.text !== pattern) }
}

// ─── Faixa numerica (fase 3b) ────────────────────────────────────────────────

/**
 * Numero de um texto de celula, ou null. Aceita o formato JS (`10.5`, `-3`) e o
 * de planilha em pt-BR (`10,5`, `1.234,56`) — o CSV com `;` do Excel vem assim.
 * `1.234` sem virgula vale 1,234 (o formato JS vence quando os dois servem).
 */
export function parseNum(v) {
  if (v == null) return null
  const t = String(v).trim()
  if (t === '') return null
  // Descarte rapido: a ordenacao chama isto duas vezes por comparacao, e texto
  // comum («Curitiba») comeca com letra — so algarismo, sinal ou ponto segue.
  const c0 = t.charCodeAt(0)
  if (!((c0 >= 48 && c0 <= 57) || c0 === 43 || c0 === 45 || c0 === 46)) return null
  const n = Number(t)
  if (Number.isFinite(n)) return n
  if (/^[-+]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) || /^[-+]?\d+,\d+$/.test(t)) {
    const m = Number(t.replace(/\./g, '').replace(',', '.'))
    return Number.isFinite(m) ? m : null
  }
  return null
}

/** Coluna numerica: todo valor nao vazio e numero (e ha pelo menos um). */
export function isNumericColumn(texts) {
  let any = false
  for (const t of texts) {
    if (String(t).trim() === '') continue
    if (parseNum(t) == null) return false
    any = true
  }
  return any
}

/** Guarda um lado da faixa (`min` = ≥, `max` = ≤) como TEXTO: o invalido fica visivel, sem filtrar. */
export function setRange(cond, side, value) {
  return { ...baseOf(cond), [side]: value }
}

/** Rotulo de um valor na lista e nos chips: o vazio aparece como «(vazio)». */
export function valueLabel(v) {
  return v === '' ? '(vazio)' : v
}

/**
 * Ordem de dois textos de celula: os dois numericos → por numero; senao, por
 * texto. Celula vazia NAO vale 0 (antes `Number('')` misturava vazio aos
 * numeros — analise 261117, U12). Numero pelo `parseNum`, o mesmo da faixa:
 * `10,5` ordena como 10,5 (antes ia por texto e ficava antes de `7`).
 * Usada na ordenacao da grade e na lista do filtro.
 */
export function compareText(a, b) {
  const an = parseNum(a), bn = parseNum(b)
  if (an != null && bn != null) return an - bn
  return a.localeCompare(b)
}
