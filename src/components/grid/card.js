/**
 * Regras da vista de CARDS da grade (fase 5b; spec 261225, DEC-020), sem DOM:
 * o que aparece no card, o que conta como imagem e para onde vao as setas.
 *
 * Escolhas do dono = { title, fields, image }. null em `title` ou `fields` =
 * automatico; null em `image` = sem imagem (D4: so quando ele escolhe o campo).
 */
import { fold } from './filter'

export const AUTO_FIELDS = 6
export const NO_CARD_CHOICES = { title: null, fields: null, image: null }
const TITLE_NAMES = new Set(['nome', 'name', 'titulo', 'title', 'label'])

/** Coluna do titulo: pelo nome; senao, a primeira de texto; senao, a primeira. */
export function autoTitle(columns, rows) {
  const named = columns.find(c => TITLE_NAMES.has(fold(c)))
  if (named !== undefined) return named
  const text = columns.find(c => typeof rows.find(r => r[c] != null && r[c] !== '')?.[c] === 'string')
  return text !== undefined ? text : columns[0]
}

/** Escolhas guardadas, sem as colunas que o arquivo nao tem mais. */
export function keepChoices(saved, columns) {
  const known = c => (columns.includes(c) ? c : null)
  return {
    title: known(saved?.title),
    fields: Array.isArray(saved?.fields) ? saved.fields.filter(c => columns.includes(c)) : null,
    image: known(saved?.image),
  }
}

/** O card como ele sai na tela: titulo, campos (na ordem do arquivo) e imagem. */
export function resolveCard(choices, columns, rows) {
  const { title: chosen, fields, image } = keepChoices(choices, columns)
  const title = chosen ?? autoTitle(columns, rows)
  const body = columns.filter(c => c !== title)
  return {
    title, image,
    fields: fields ? body.filter(c => fields.includes(c)) : body.filter(c => c !== image).slice(0, AUTO_FIELDS),
  }
}

/** Texto de um valor no card: lista de valores «a · b · c»; objeto «{ 2 chaves }»; '' = nao ocupa espaco. */
export function cardText(v) {
  if (v == null) return ''
  if (typeof v !== 'object') return String(v)
  if (!Array.isArray(v)) { const n = Object.keys(v).length; return `{ ${n} ${n === 1 ? 'chave' : 'chaves'} }` }
  if (v.some(x => x !== null && typeof x === 'object')) return `[ ${v.length} ${v.length === 1 ? 'item' : 'itens'} ]`
  return v.map(x => String(x)).join(' · ')
}

/** Endereco que pode ir para um <img>, ou null. So https:, http: e data:image/ (DEC-020, D4). */
export function imageUrl(v) {
  const t = typeof v === 'string' ? v.trim() : ''
  return /^(https?:\/\/|data:image\/)/i.test(t) ? t : null
}

/** Fileiras de cards como ficam na tela, com `perRow` por fileira: a linha de grupo sempre quebra. */
export function cardRows(items, perRow) {
  const out = []
  let line = null
  for (const item of items) {
    if (item.kind === 'group') { line = null; continue }
    if (!line || line.length >= perRow) { line = []; out.push(line) }
    line.push(item.row.id)
  }
  return out
}

/**
 * Card para onde a seta leva, ou null na borda. Esquerda e direita seguem a
 * ordem de leitura; cima e baixo mudam de fileira (na mais curta, o ultimo).
 */
export function moveCard(items, id, key, perRow) {
  const rows = cardRows(items, Math.max(1, perRow))
  const r = rows.findIndex(l => l.includes(id))
  if (r === -1) return null
  const c = rows[r].indexOf(id)
  if (key === 'ArrowRight') return rows[r][c + 1] ?? rows[r + 1]?.[0] ?? null
  if (key === 'ArrowLeft') return rows[r][c - 1] ?? rows[r - 1]?.at(-1) ?? null
  const line = rows[r + (key === 'ArrowDown' ? 1 : -1)]
  return line ? line[Math.min(c, line.length - 1)] : null
}
