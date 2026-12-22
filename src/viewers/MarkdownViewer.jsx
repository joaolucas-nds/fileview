import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { renderMarkdown } from './renderMarkdown'

export default function MarkdownViewer() {
  const { activeFile } = useApp()

  const html = useMemo(() => {
    if (!activeFile) return ''
    try {
      return renderMarkdown(activeFile.content)
    } catch {
      return '<p style="color:red">Erro ao renderizar o Markdown.</p>'
    }
  }, [activeFile?.content])

  // Um clique so para todos os botoes «Copiar»: eles vem no HTML do documento.
  // Copia o texto do bloco, sem o nome da linguagem.
  const onClick = async (e) => {
    const btn = e.target.closest?.('[data-copy-code]')
    const code = btn?.closest('.code-block')?.querySelector('pre code')
    if (!code) return
    let label = 'Copiado ✓'
    try {
      await navigator.clipboard.writeText(code.textContent)
    } catch {
      label = 'Não deu para copiar'
    }
    btn.textContent = label
    clearTimeout(btn.resetTimer)
    btn.resetTimer = setTimeout(() => { btn.textContent = 'Copiar' }, 1600)
  }

  return (
    <div style={{
      height: '100%', overflowY: 'auto',
      padding: '2.5rem 3rem',
    }}>
      <div
        className="md-output"
        onClick={onClick}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
