/**
 * Editar sem regravar o que nao foi tocado (DEC-019). O editor so sabe
 * escrever o documento INTEIRO de novo, no estilo dele; aqui cada bloco de cima
 * (paragrafo, lista, tabela...) lembra o trecho do arquivo de onde veio, e
 * bloco intacto sai byte a byte igual. So o bloco editado e reescrito.
 */
import { Fragment, DOMParser as PMDOMParser } from '@tiptap/pm/model'

/** Trechos do arquivo: um por bloco de cima, mais o que ha antes, entre e depois deles. */
function splitBlocks(md, source) {
  const starts = [0]
  for (const m of source.matchAll(/\r\n|\n|\r/g)) starts.push(m.index + m[0].length)
  starts.push(source.length)
  const lineEmpty = (n) => source.slice(starts[n], starts[n + 1]).trim() === ''
  const blocks = []
  for (const t of md.parse(source, {})) {
    if (t.level !== 0 || t.nesting === -1 || !t.map) continue
    let [from, to] = t.map
    while (to > from + 1 && lineEmpty(to - 1)) to-- // lista leva a linha vazia seguinte
    const end = Math.max(from, to - 1)
    blocks.push({ from: starts[from], to: starts[end] + source.slice(starts[end], starts[end + 1]).replace(/[\r\n]+$/, '').length })
  }
  const texts = blocks.map(b => source.slice(b.from, b.to))
  // gaps[i] = o que vem ANTES do bloco i; o ultimo = o fim do arquivo. Linha de
  // referencia (`[a]: url`) nao gera bloco: mora aqui e por isso nunca se perde.
  const gaps = [...blocks, { from: source.length }].map((b, i) => source.slice(i ? blocks[i - 1].to : 0, b.from))
  return { texts, gaps }
}

/**
 * Quantos nos do editor um trecho gera (quase sempre 1). Documento INERTE, do
 * DOMParser: num `div.innerHTML` da pagina, um `onerror` do arquivo rodaria.
 */
function countNodes(editor, text) {
  const html = editor.storage.markdown.parser.parse(text)
  const el = new window.DOMParser().parseFromString(`<body>${html}</body>`, 'text/html').body
  return PMDOMParser.fromSchema(editor.schema).parse(el).childCount
}

/**
 * Liga cada bloco do arquivo aos nos do documento recem-aberto.
 * @returns {{nodes: object[], texts: string[], gaps: string[], eol: string} | null}
 *          `nodes[i]` = lista de nos do bloco i; null = nao deu para ligar
 */
export function captureSource(editor, doc, source) {
  const { texts, gaps } = splitBlocks(editor.storage.markdown.parser.md, source)
  const eol = source.includes('\r\n') ? '\r\n' : '\n'
  const all = []
  doc.forEach(n => all.push(n))
  if (!texts.length) return { nodes: [], texts, gaps, eol }
  let sizes = texts.map(() => 1)
  if (texts.length !== all.length) {
    // Lista que mistura tarefa e item comum vira dois nos, por exemplo
    sizes = texts.map(t => countNodes(editor, t))
    if (sizes.reduce((a, b) => a + b, 0) !== all.length) return null
  }
  let at = 0
  return { nodes: sizes.map(n => all.slice(at, (at += n))), texts, gaps, eol }
}

const LISTS = ['bulletList', 'taskList']

/** Um bloco reescrito. A lista mantem o marcador do arquivo e nao repete o da vizinha (as duas virariam uma). */
function serializeNode(editor, node, original, prevText, nextText) {
  const { serializer, options } = editor.storage.markdown
  const saved = options.bulletListMarker
  if (LISTS.includes(node.type.name)) {
    const own = /^\s*([-*+])\s/.exec(original || '')?.[1]
    const near = [prevText, nextText].map(t => /^\s*([-*+])\s/.exec(t || '')?.[1])
    options.bulletListMarker = own || ['-', '*', '+'].find(m => !near.includes(m))
  }
  try {
    return serializer.serialize(Fragment.from(node)).replace(/\n+$/, '')
  } finally {
    options.bulletListMarker = saved
  }
}

/** O Markdown do documento atual, com os blocos intactos copiados do arquivo. */
export function serializePreserving(editor, doc, src) {
  if (!src) return editor.storage.markdown.getMarkdown()
  const now = []
  doc.forEach(n => now.push(n))
  const total = src.nodes.length
  // 1o: o mesmo objeto. O ProseMirror so troca o no que muda, entao basta comparar.
  const firstOf = new Map(src.nodes.map((g, i) => [g[0], i]))
  const intact = (group, at) => group.every((n, k) => now[at + k] && (now[at + k] === n || now[at + k].eq(n)))
  const units = [] // { orig: indice do bloco | null, nodes }
  let last = -1
  for (let i = 0; i < now.length;) {
    const o = firstOf.get(now[i])
    if (o !== undefined && o > last && intact(src.nodes[o], i)) {
      units.push({ orig: o, nodes: src.nodes[o] }); last = o; i += src.nodes[o].length
    } else { units.push({ orig: null, nodes: [now[i]] }); i++ }
  }
  // 2o: entre dois blocos ja ligados, igual em conteudo (volta do desfazer) ou,
  // sobrando o mesmo numero dos dois lados, na mesma posicao (`was` = o editado)
  for (let a = 0; a < units.length; a++) {
    if (units[a].orig !== null) continue
    let b = a
    while (b < units.length && units[b].orig === null) b++
    const lo = a ? units[a - 1].orig + 1 : 0, hi = b < units.length ? units[b].orig : total
    let from = lo
    for (let k = a; k < b; k++) {
      for (let o = from; o < hi; o++) {
        const g = src.nodes[o]
        if (g.length === 1 && g[0].eq(units[k].nodes[0])) { units[k].orig = o; from = o + 1; break }
      }
    }
    if (units.slice(a, b).every(u => u.orig === null) && b - a === hi - lo) {
      for (let k = a; k < b; k++) units[k].was = lo + k - a
    }
    a = b
  }

  const toEol = (s) => s.replace(/\r\n|\n/g, src.eol)
  const known = (u) => u.orig ?? u.was
  const texts = units.map((u, i) => {
    if (u.orig !== null) return src.texts[u.orig]
    const near = (v) => (v && known(v) !== undefined ? src.texts[known(v)] : '')
    return toEol(serializeNode(editor, u.nodes[0], u.was !== undefined ? src.texts[u.was] : '', near(units[i - 1]), near(units[i + 1])))
  })

  // Separadores: o do arquivo, enquanto os dois lados forem vizinhos nele. Num
  // corte ou numa insercao, uma linha vazia mais o que o trecho tinha de util
  // (linha de referencia de link).
  const blank = src.eol + src.eol
  const useful = (from, to) => src.gaps.slice(from, to + 1).map(g => g.trim()).filter(Boolean)
  const sameKind = (u) => u.orig !== null || (u.was !== undefined && src.nodes[u.was][0].type === u.nodes[0].type)
  let out = '', prev = -1
  units.forEach((u, i) => {
    const o = known(u)
    if (o === undefined) out += i ? blank : (src.gaps[0].trim() ? '' : src.gaps[0])
    else {
      const kept = src.gaps[o]
      const neighbours = o === prev + 1 && (i === 0 || known(units[i - 1]) === prev)
      if (neighbours && (i === 0 || kept.trim() || kept.length > src.eol.length || (sameKind(u) && sameKind(units[i - 1])))) out += kept
      else {
        const extra = useful(prev + 1, o)
        out += (i ? blank : '') + (extra.length ? extra.join(blank) + blank : '')
      }
      prev = o
    }
    out += texts[i]
  })
  const tail = useful(prev + 1, total - 1)
  if (tail.length) out += blank + tail.join(blank)
  return out + src.gaps[total]
}
