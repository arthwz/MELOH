import { useEffect, useRef } from 'react'

/**
 * Fundo do quiz: fios verticais que se afastam do dedo/cursor (Figma › Experiência).
 * Decorativo (aria-hidden). Com "reduzir movimento", os fios ficam parados.
 */
export default function FiosInterativos() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, raf = 0
    const alvo = { x: -9999, y: -9999 }
    const pos = { x: -9999, y: -9999 }
    let ativo = false

    const cor = () => getComputedStyle(document.documentElement).getPropertyValue('--c-areia').trim() || '#D9C7B0'

    function tamanho() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas!.clientWidth; h = canvas!.clientHeight
      canvas!.width = w * dpr; canvas!.height = h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function desenhar() {
      ctx!.clearRect(0, 0, w, h)
      const passo = w < 768 ? 9 : 12
      const raio = w < 768 ? 90 : 140
      ctx!.strokeStyle = cor(); ctx!.globalAlpha = 0.6; ctx!.lineWidth = 0.8
      for (let x0 = passo / 2, i = 0; x0 < w; x0 += passo, i++) {
        ctx!.beginPath()
        for (let y = -10; y <= h + 10; y += 12) {
          const onda = Math.sin(y / 140 + i * 0.35) * 4
          const dx = x0 - pos.x, dy = y - pos.y
          const forca = Math.exp(-(dx * dx + dy * dy) / (raio * raio))
          const x = x0 + onda + Math.sign(dx || 1) * forca * 26
          if (y === -10) ctx!.moveTo(x, y); else ctx!.lineTo(x, y)
        }
        ctx!.stroke()
      }
      if (ativo && pos.x > -1000) {
        ctx!.globalAlpha = 1; ctx!.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--c-grafite').trim()
        ctx!.beginPath(); ctx!.arc(pos.x, pos.y, 22, 0, Math.PI * 2); ctx!.stroke()
        ctx!.fillStyle = ctx!.strokeStyle; ctx!.beginPath(); ctx!.arc(pos.x, pos.y, 3, 0, Math.PI * 2); ctx!.fill()
      }
    }

    function passo() {
      pos.x += (alvo.x - pos.x) * 0.18; pos.y += (alvo.y - pos.y) * 0.18
      desenhar()
      if (Math.abs(alvo.x - pos.x) > 0.5 || Math.abs(alvo.y - pos.y) > 0.5) raf = requestAnimationFrame(passo)
      else raf = 0
    }
    const mover = (e: PointerEvent) => {
      const r = canvas!.getBoundingClientRect()
      alvo.x = e.clientX - r.left; alvo.y = e.clientY - r.top; ativo = true
      if (pos.x < -1000) { pos.x = alvo.x; pos.y = alvo.y }
      if (!raf) raf = requestAnimationFrame(passo)
    }
    const sair = () => { ativo = false; alvo.x = pos.x = -9999; alvo.y = pos.y = -9999; desenhar() }

    tamanho(); desenhar()
    const aoRedimensionar = () => { tamanho(); desenhar() }
    window.addEventListener('resize', aoRedimensionar)
    const tema = new MutationObserver(desenhar)
    tema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] })
    if (!parado) {
      window.addEventListener('pointermove', mover, { passive: true })
      window.addEventListener('pointerdown', mover, { passive: true })
      document.addEventListener('pointerleave', sair)
    }
    return () => {
      cancelAnimationFrame(raf); tema.disconnect()
      window.removeEventListener('resize', aoRedimensionar)
      window.removeEventListener('pointermove', mover); window.removeEventListener('pointerdown', mover)
      document.removeEventListener('pointerleave', sair)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 size-full pointer-events-none" />
}
