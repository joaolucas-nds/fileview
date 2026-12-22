/**
 * Markdown → HTML da Previa (DEC-018). Duas coisas alem do `marked`:
 * 1. bloco de codigo ganha cores, o nome da linguagem e o botao «Copiar»;
 * 2. o HTML inteiro passa pelo DOMPurify ANTES de ir para a tela: o Markdown
 *    aceita HTML cru, e um `<img onerror=...>` num .md de terceiros rodava
 *    como script da pagina.
 */
import { Marked } from 'marked'
import DOMPurify from 'dompurify'
import { createLowlight, common } from 'lowlight'

const lowlight = createLowlight(common)
// Acima disto o bloco sai sem cores: colorir um log gigante trava a aba
const MAX_HIGHLIGHT = 100_000

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escapeHtml = (s) => s.replace(/[&<>"]/g, c => ESCAPES[c])

/** Arvore do lowlight (so texto e <span class>) → HTML. */
function treeToHtml(nodes) {
  return nodes.map(n => (n.type === 'text'
    ? escapeHtml(n.value)
    : `<span class="${escapeHtml((n.properties?.className || []).join(' '))}">${treeToHtml(n.children)}</span>`)).join('')
}

/** Um bloco ``` com a barra de cima. Linguagem que o lowlight nao conhece fica sem cores, com o nome. */
function codeBlock({ text, lang }) {
  const name = (lang || '').trim().split(/\s+/)[0]
  const known = name && text.length <= MAX_HIGHLIGHT && lowlight.registered(name.toLowerCase())
  const body = known ? treeToHtml(lowlight.highlight(name.toLowerCase(), text).children) : escapeHtml(text)
  return `<div class="code-block"><div class="code-head"><span>${escapeHtml(name)}</span>` +
    `<button type="button" data-copy-code title="Copiar o bloco inteiro">Copiar</button></div>` +
    `<pre><code>${body}</code></pre></div>\n`
}

const marked = new Marked({ gfm: true, breaks: false, useNewRenderer: true, renderer: { code: codeBlock } })

// Link abre em outra aba: na mesma, o site tomava o lugar do FileView e os
// arquivos abertos se perdiam. `noopener` impede o site de mexer nesta pagina.
// Link para o proprio documento (`#secao`) fica aqui. Roda depois da limpeza,
// entao vale tambem para <a> escrito em HTML no .md.
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (!['a', 'area'].includes(node.nodeName.toLowerCase())) return
  const href = node.getAttribute('href') ?? node.getAttribute('xlink:href')
  if (!href || href.trim().startsWith('#')) return
  node.setAttribute('target', '_blank')
  node.setAttribute('rel', 'noopener')
})

/**
 * Converte e limpa. Sai: script, atributo `on*`, link `javascript:`, iframe
 * (padrao do DOMPurify) e tambem <style> e <form> — um <style> no .md mudaria
 * o FileView inteiro, nao so o documento.
 */
export function renderMarkdown(text) {
  return DOMPurify.sanitize(marked.parse(text || ''), { FORBID_TAGS: ['style', 'form'] })
}
