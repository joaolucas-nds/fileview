import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getMarkRange } from '@tiptap/core'
import { isSafeUrl } from './markdownExtensions'
import { barBtn, placePopover, popoverStyle, useOutsideClose } from '../components/grid/ui'

/** Da para por link aqui? (bloco de codigo e HTML do arquivo nao aceitam) */
export function canLink(editor) {
  return !!editor && !editor.isActive('codeBlock') && !editor.isActive('rawHtmlBlock')
}

const FILE_EXT = /\.(md|txt|pdf|json|csv|ya?ml|xml|toml|log|html?|png|jpe?g|gif|svg|webp)$/i

/**
 * O endereco como vai para o arquivo. `exemplo.com` ganha `https://` (sem isso
 * seria um arquivo vizinho chamado «exemplo.com»), e-mail ganha `mailto:`;
 * `./outro.md`, `outro.md` e `#secao` ficam como estao. Espaco quebraria o
 * `[texto](endereco)`: vira %20.
 */
export function normalizeUrl(text) {
  const url = text.trim().replace(/\s/g, '%20')
  if (/^[a-z]:[\\/]/i.test(url)) return `file:///${url.replace(/\\/g, '/')}` // C:\pasta\arquivo
  if (!url || /^[a-z][a-z\d+.-]*:(?!\d)/i.test(url) || /^[./#?]/.test(url)) return url
  if (/^[^@/]+@[^@/]+\.[^@/]+$/.test(url)) return `mailto:${url}`
  const host = url.split(/[/?#]/)[0]
  if (/^localhost(:\d+)?$/i.test(host)) return `http://${url}`
  const looksLikeSite = /^([\w-]+\.)+[a-z]{2,}(:\d+)?$/i.test(host)
  return looksLikeSite && !(host === url && FILE_EXT.test(host)) ? `https://${url}` : url
}

/**
 * Painel do link. Com o cursor num link, troca ou tira o link inteiro; com
 * texto selecionado, poe o link nele; sem nada, pede tambem o texto.
 */
export default function LinkPopover({ editor, onClose }) {
  const boxRef = useRef(null)
  // Alvo fixado ao abrir: o foco sai do editor para o campo
  const [target] = useState(() => {
    const { selection, schema } = editor.state
    const link = schema.marks.link
    // Cursor num link: ele inteiro. Selecao: o que esta selecionado, mesmo que so parte.
    const range = selection.empty ? getMarkRange(selection.$from, link) : null
    const { from, to } = range || selection
    const attrs = editor.getAttributes('link')
    return { from, to, href: attrs.href || '', title: attrs.title || null, inLink: editor.isActive('link'), empty: from === to }
  })
  const [pos] = useState(() => placePopover({ getBoundingClientRect: () => editor.view.coordsAtPos(target.from) }))
  const [url, setUrl] = useState(target.href)
  const [text, setText] = useState('')
  const close = () => { editor.view.focus(); onClose() }
  useOutsideClose(boxRef, '[data-link-popover]', onClose)

  const href = normalizeUrl(url)
  const bad = href !== '' && !isSafeUrl(href)
  const apply = (e) => {
    e.preventDefault()
    if (!href || bad) return
    editor.view.focus() // ja, e nao no proximo quadro como o focus() do Tiptap: uma tecla rapida se perderia
    const mark = { type: 'link', attrs: { href, title: target.title } }
    const chain = editor.chain().focus()
    if (target.empty) {
      chain.insertContentAt(target.from, { type: 'text', text: text.trim() || url.trim(), marks: [mark] }).run()
    } else {
      // Aqui, e nao o `setLink`, que perde a dica
      chain.setTextSelection({ from: target.from, to: target.to }).setMark('link', mark.attrs).setTextSelection(target.to).run()
    }
    onClose()
  }
  const remove = () => {
    editor.view.focus()
    editor.chain().focus().setTextSelection({ from: target.from, to: target.to }).unsetMark('link').setTextSelection(target.to).run()
    onClose()
  }

  return createPortal(
    <form ref={boxRef} data-link-popover role="dialog" aria-label={target.inLink ? 'Trocar o link' : 'Novo link'} onSubmit={apply}
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close() } }}
      style={{ ...popoverStyle(pos), padding: '10px', gap: '6px' }}>
      <input autoFocus value={url} onChange={e => setUrl(e.target.value)} onFocus={e => e.target.select()}
        placeholder="Endereço: exemplo.com, ./outro.md…" aria-label="Endereço do link" aria-invalid={bad || undefined}
        style={{ ...field, borderColor: bad ? 'var(--red)' : 'var(--border)' }} />
      {target.empty && (
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Texto (vazio = o endereço)" aria-label="Texto do link" style={field} />
      )}
      {bad && <span style={{ color: 'var(--red)' }}>Este endereço executa código: não vira link.</span>}
      {!bad && href !== url.trim() && <span style={{ color: 'var(--text-muted)', overflowWrap: 'anywhere' }}>Vai como: {href}</span>}
      <div style={{ display: 'flex', gap: '4px' }}>
        <button type="submit" disabled={!href || bad} style={{ ...barBtn, opacity: !href || bad ? 0.5 : 1 }}>{target.inLink ? 'Trocar' : 'Pôr link'}</button>
        {target.inLink && <button type="button" onClick={remove} style={barBtn}>Tirar link</button>}
        <button type="button" onClick={close} style={{ ...barBtn, marginLeft: 'auto' }}>Cancelar</button>
      </div>
    </form>,
    document.body,
  )
}

const field = {
  padding: '5px 8px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
  fontSize: '12px', background: 'var(--bg)', color: 'var(--text)', outline: 'none',
}
