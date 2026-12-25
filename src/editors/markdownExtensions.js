/**
 * Extensoes do modo Editar que conhecem o que um .md costuma ter (DEC-019).
 * O que o editor nao conhece ele descarta ao montar o documento, e a edicao
 * seguinte grava o arquivo sem aquilo — era assim que link, imagem e tarefa
 * sumiam. Cada extensao daqui tem ida (ler) e volta (escrever) para Markdown.
 */
import { Mark, Node, getHTMLFromFragment } from '@tiptap/core'
import { Fragment } from '@tiptap/pm/model'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Code from '@tiptap/extension-code'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import Table from '@tiptap/extension-table'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// ─── HTML cru do arquivo ─────────────────────────────────────────────────────
// Tags que o editor sabe desenhar e escrever de volta passam; o resto (<kbd>,
// <details>, comentario...) aparece como codigo, editavel, e sai igual.
// So a forma exata que o editor escreve: atributo a mais (`onerror`) ou CSS alem
// da cor nao passa.
const KNOWN_OPEN = /^<(?:(u|mark)|(span) style="color: ?[\w#(),.% -]+;?"|(mark) data-color="[\w#(),.% -]*" style="[\w#(),.%:; -]*")>$/i
const KNOWN_CLOSE = /^<\/(u|mark|span)>$/i
const KNOWN_SINGLE = /^<br ?\/?>$/i
// A caixa que o leitor de tarefas cria — ele, nao o arquivo (ver setupRawHtml)
const TASK_BOX = /^<input class="task-list-item-checkbox"( checked="")?( disabled="" )? ?type="checkbox">$/

/** Marca, numa linha, as tags conhecidas que tem par: `<u>` sem `</u>` fica como texto. */
function markKnownTags(children) {
  const open = []
  for (const t of children) {
    if (t.type !== 'html_inline') continue
    t.meta = 'raw'
    if (KNOWN_SINGLE.test(t.content)) { t.meta = 'known'; continue }
    const o = KNOWN_OPEN.exec(t.content), c = KNOWN_CLOSE.exec(t.content)
    if (o) open.push({ tag: (o[1] || o[2] || o[3]).toLowerCase(), token: t })
    else if (c && open.length && open[open.length - 1].tag === c[1].toLowerCase()) {
      open.pop().token.meta = 'known'
      t.meta = 'known'
    }
  }
}

/**
 * Endereco que pode virar link ou imagem. O padrao recusava tambem `file:`,
 * `obsidian:` e imagem SVG embutida: viravam texto, e a edicao os estragava.
 * So os que executam codigo ficam de fora (a Previa tambem os tira, DEC-018).
 */
export function isSafeUrl(url) {
  const u = String(url || '').replace(/[\u0000-\u0020]/g, '').toLowerCase()
  return !/^(javascript|vbscript):/.test(u) && (!u.startsWith('data:') || u.startsWith('data:image/'))
}

function setupRawHtml(md) {
  if (md.rawHtmlReady) return // o tiptap-markdown chama isto a cada leitura
  md.rawHtmlReady = true
  // Logo que a linha e lida, antes de o leitor de tarefas criar as caixas dele:
  // assim toda tag escrita no arquivo fica marcada, e a do leitor nao
  md.core.ruler.at('inline', state => {
    for (const t of state.tokens) {
      if (t.type !== 'inline') continue
      md.inline.parse(t.content, md, state.env, t.children)
      markKnownTags(t.children)
    }
  })
  md.renderer.rules.html_inline = (tokens, i) => {
    const { meta, content } = tokens[i]
    if (meta === 'known' || (!meta && TASK_BOX.test(content))) return content
    return `<span data-raw-html>${escapeHtml(content)}</span>`
  }
  md.validateLink = isSafeUrl
  // O tiptap-markdown apaga a quebra de linha que vem depois de um elemento, e
  // «**a**\nb» virava «ab»: aqui ela ja sai como o espaco que representa
  md.renderer.rules.softbreak = () => ' '
  md.renderer.rules.html_block = (tokens, i) =>
    `<div data-raw-html-block>${escapeHtml(tokens[i].content.replace(/\s+$/, ''))}</div>`
}

const RawHtml = Mark.create({
  name: 'rawHtml',
  inclusive: false,
  parseHTML: () => [{ tag: 'span[data-raw-html]' }],
  renderHTML: () => ['span', { 'data-raw-html': '', class: 'raw-html' }, 0],
  addStorage: () => ({ markdown: { serialize: { open: '', close: '' }, parse: { setup: setupRawHtml } } }),
})

const RawHtmlBlock = Node.create({
  name: 'rawHtmlBlock',
  group: 'block',
  content: 'text*',
  marks: '',
  code: true,
  defining: true,
  parseHTML: () => [{ tag: 'div[data-raw-html-block]', preserveWhitespace: 'full' }],
  renderHTML: () => ['div', { 'data-raw-html-block': '', class: 'raw-html-block', title: 'HTML do arquivo' }, 0],
  addStorage: () => ({
    markdown: {
      serialize(state, node) {
        state.text(node.textContent, false)
        state.closeBlock(node)
      },
    },
  }),
})

// ─── Texto ───────────────────────────────────────────────────────────────────
// So escapa o que mudaria de sentido. O padrao trocava todo `<` e `>` (ate em
// codigo, onde `a < b` virava `a &lt; b`), `[^1]` e `[!NOTE]`.
const MarkdownText = Text.extend({
  addStorage: () => ({
    markdown: {
      serialize(state, node) {
        const has = (name) => node.marks.some(m => m.type.name === name)
        let text = node.text
        const literal = has('code') || has('rawHtml')
        if (!literal) text = text.replace(/&(?=#?\w+;)/g, '&amp;').replace(/<(?=[a-z/!?])/gi, '&lt;')
        // Dentro de tabela, `|` fecharia a celula
        if (state.inTable) text = text.replace(/\|/g, '\\|')
        if (literal) { state.text(text, false); return }
        const esc = state.esc
        state.esc = (s, startOfLine) => esc.call(state, s.replace(/\\\|/g, '\u0001'), startOfLine)
          .replace(/\\\[(\^[^\s\]\\]+|!\w+)\\\]/g, '[$1]').replace(/\u0001/g, '\\|')
        try { state.text(text) } finally { state.esc = esc }
      },
    },
  }),
})

// O tiptap-markdown mede onde a marca comeca ANTES de escrever o `> ` da linha:
// negrito no comeco do 2o paragrafo de uma citacao saia como ` **Texto`. O
// write vazio poe o prefixo antes.
const MarkdownParagraph = Paragraph.extend({
  addStorage: () => ({
    markdown: {
      serialize(state, node) {
        state.write('')
        state.renderInline(node)
        state.closeBlock(node)
      },
    },
  }),
})

// ─── Tabela ──────────────────────────────────────────────────────────────────
// Guarda o alinhamento da coluna (`:-:`), que vem como style na celula.
const withAlign = (Cell) => Cell.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: null,
        parseHTML: el => el.style.textAlign || el.getAttribute('align') || null,
        renderHTML: a => (a.align ? { style: `text-align: ${a.align}` } : {}),
      },
    }
  },
})
const RULE = { left: ':---', center: ':---:', right: '---:' }

/** Cabe numa tabela Markdown? (cabecalho so na 1a linha, sem celula mesclada, um paragrafo por celula) */
function fitsMarkdown(table) {
  let ok = true
  table.forEach((row, _, i) => row.forEach(cell => {
    if ((cell.type.name === 'tableHeader') !== (i === 0) || cell.attrs.colspan > 1 || cell.attrs.rowspan > 1 ||
      cell.childCount !== 1 || cell.firstChild.type.name !== 'paragraph') ok = false
  }))
  return ok
}

const MarkdownTable = Table.extend({
  addStorage() {
    return {
      markdown: {
        serialize(state, node) {
          // Fora do formato, sai como tabela HTML em vez de se perder
          if (!fitsMarkdown(node)) {
            state.write(getHTMLFromFragment(Fragment.from(node), node.type.schema))
            state.closeBlock(node)
            return
          }
          state.inTable = true
          node.forEach((row, _, i) => {
            state.write('|')
            row.forEach(cell => {
              state.write(' ')
              state.renderInline(cell.firstChild) // imagem sozinha tambem conta
              state.write(' |')
            })
            state.ensureNewLine()
            if (i === 0) {
              const rules = []
              row.forEach(cell => rules.push(RULE[cell.attrs.align] || '---'))
              state.write(`| ${rules.join(' | ')} |`)
              state.ensureNewLine()
            }
          })
          state.closeBlock(node)
          state.inTable = false
        },
      },
    }
  },
})

// ─── Link, imagem, codigo ────────────────────────────────────────────────────
const MarkdownLink = Link.extend({
  addAttributes() {
    return { ...this.parent?.(), title: { default: null } } // o Link do Tiptap 2 descarta a dica
  },
}).configure({ isAllowedUri: isSafeUrl, openOnClick: false, autolink: false, HTMLAttributes: { target: null, rel: null } })

const MarkdownImage = Image.configure({ inline: true, allowBase64: true })

// O Code do Tiptap exclui as outras marcas: [`x`](url) perdia o link e **`x`**, o negrito
const MarkdownCode = Code.extend({
  excludes: '',
  // Sem o `escape: false` do padrao, que pula o MarkdownText (e o `|` na tabela)
  addStorage: () => ({ markdown: { serialize: { open: codeFence, close: codeFence } } }),
})

/** Crases que cercam o codigo: uma a mais que a maior sequencia de dentro. */
function codeFence(_state, mark, parent, index) {
  // Na abertura o no e `index`; no fechamento, o anterior
  const has = (i) => i >= 0 && i < parent.childCount && mark.isInSet(parent.child(i).marks)
  const text = (has(index) && !has(index - 1) ? parent.child(index) : parent.child(index - 1)).text || ''
  const longest = Math.max(0, ...(text.match(/`+/g) || []).map(r => r.length))
  if (!longest) return '`'
  const fence = '`'.repeat(longest + 1)
  return has(index) && !has(index - 1) ? fence + ' ' : ' ' + fence
}

// Lista sem linha vazia entre os itens continua assim (o tiptap-markdown so
// cuida disso nas outras listas)
const MarkdownTaskList = TaskList.extend({
  addAttributes: () => ({ tight: { default: true, rendered: false, parseHTML: el => !el.querySelector('p') } }),
})

export const markdownExtensions = [
  MarkdownParagraph, MarkdownText, MarkdownCode, MarkdownLink, MarkdownImage,
  MarkdownTaskList, TaskItem.configure({ nested: true }),
  MarkdownTable.configure({ resizable: true }), withAlign(TableCell), withAlign(TableHeader),
  RawHtml, RawHtmlBlock,
]
