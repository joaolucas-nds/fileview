/**
 * Pecas de tela que os paineis flutuantes dividem: filtro da coluna e agrupar
 * (grade) e link (editor de Markdown).
 */
import { useEffect, useRef } from 'react'

export const POPOVER_WIDTH = 260

export const barBtn = {
  fontSize: '11px', padding: '3px 8px', borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)', background: 'var(--surface)',
  color: 'var(--text)', cursor: 'pointer',
}

/** Moldura do painel: desenhado no body, em posicao fixa (nao mexe na tabela, FIX-005). */
export function popoverStyle(pos) {
  return {
    position: 'fixed', left: pos.left, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight,
    width: `${POPOVER_WIDTH}px`, zIndex: 1100, display: 'flex', flexDirection: 'column', overflowY: 'auto',
    background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
    boxShadow: '0 6px 24px rgba(0,0,0,0.18)', fontSize: '12px', color: 'var(--text)',
  }
}

/**
 * Posicao do painel: logo abaixo da ancora, sem sair da janela (encosta na
 * borda); sem espaco embaixo, abre para cima.
 */
export function placePopover(anchor) {
  const r = anchor?.getBoundingClientRect?.() || { left: 8, top: 40, bottom: 40 }
  const vw = window.innerWidth || 1024
  const vh = window.innerHeight || 768
  const left = Math.max(8, Math.min(r.left, vw - POPOVER_WIDTH - 8))
  const below = vh - r.bottom - 10
  if (below >= 240 || below >= r.top) return { left, top: r.bottom + 2, maxHeight: Math.max(160, below) }
  return { left, bottom: vh - r.top + 2, maxHeight: Math.max(160, r.top - 10) }
}

/** Clique fora do painel fecha; quem casa com `toggle` (o botao que o abre) alterna sozinho. */
export function useOutsideClose(boxRef, toggle, onClose) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    const onDown = (e) => {
      if (boxRef.current?.contains(e.target) || e.target?.closest?.(toggle)) return
      closeRef.current(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
