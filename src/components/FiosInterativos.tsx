import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

/** Curva em coordenadas normalizadas (0–1) da tela. */
export type Curva = [number, number][]
export type FiosHandle = { capturar: (x: number, y: number) => Curva }

/*
 * Fundo do quiz (Figma › Experiência — interação e por quê):
 * - 36 fios taupe (18 em aparelhos mais fracos) que se afastam do dedo/cursor:
 *   raio ≈ 85 px, deslocamento máx. ≈ 48 px, voltam ao lugar em ≈ 1,2 s;
 * - rastro grafite fino que segue o dedo e some em ≈ 0,8 s;
 * - cada resposta transforma o rastro numa curva taupe que fica no fundo.
 * É só decoração (aria-hidden). Desligado, os fios ficam parados e não há rastro.
 */
const FiosInterativos = forwardRef<FiosHandle, { ligado: boolean; curvas: Curva[] }>(function FiosInterativos({ ligado, curvas }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const estado = useRef({ w: 0, h: 0, rastro: [] as { x: number; y: number; t: number }[], ultimo: { x: -9999, y: -9999 } })
  const curvasRef = useRef(curvas)
  const redesenhar = useRef<() => void>(() => {})
  curvasRef.current = curvas

  useImperativeHandle(ref, () => ({
    capturar(x, y) {
      const { w, h, rastro } = estado.current
      const agora = performance.now()
      const recente = rastro.filter((p) => agora - p.t < 800)
      let pts: { x: number; y: number }[]
      if (recente.length >= 4) pts = recente
      else {
        // Toque rápido ou teclado: uma curva suave que chega ao ponto escolhido
        const x0 = x < w / 2 ? x + w * 0.35 : x - w * 0.35, y0 = Math.min(h, y + h * 0.3)
        pts = Array.from({ length: 12 }, (_, i) => {
          const t = i / 11
          return { x: x0 + (x - x0) * t + Math.sin(t * Math.PI) * w * 0.08, y: y0 + (y - y0) * t * t }
        })
      }
      return pts.map((p) => [w ? p.x / w : 0, h ? p.y / h : 0])
    },
  }), [])

  useEffect(() => { redesenhar.current() }, [curvas])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const s = estado.current
    const fraco = (navigator.hardwareConcurrency || 8) <= 4
    const NFIOS = fraco ? 18 : 36, RAIO = 85, DESLOC = 48
    let raf = 0, forca = 0, ativo = false
    const alvo = { x: -9999, y: -9999 }, pos = { x: -9999, y: -9999 }
    const css = (v: string, pad: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || pad

    function tamanho() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      s.w = canvas!.clientWidth; s.h = canvas!.clientHeight
      canvas!.width = s.w * dpr; canvas!.height = s.h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function desenhar(agora = performance.now()) {
      const { w, h } = s
      ctx!.clearRect(0, 0, w, h)
      const areia = css('--c-areia', '#D9C7B0'), taupe = css('--c-taupe', '#77604A'), grafite = css('--c-grafite', '#1A1A1A')
      // fios
      const passo = w / NFIOS
      ctx!.strokeStyle = areia; ctx!.lineWidth = 1; ctx!.globalAlpha = 0.75
      for (let i = 0; i < NFIOS; i++) {
        const x0 = passo * (i + 0.5)
        ctx!.beginPath()
        for (let y = -12; y <= h + 12; y += 12) {
          const onda = Math.sin(y / 150 + i * 0.4) * 5
          const dx = x0 - pos.x, dy = y - pos.y
          const f = forca * Math.exp(-(dx * dx + dy * dy) / (2 * RAIO * RAIO))
          const x = x0 + onda + Math.sign(dx || 1) * f * DESLOC
          if (y === -12) ctx!.moveTo(x, y); else ctx!.lineTo(x, y)
        }
        ctx!.stroke()
      }
      // curvas das respostas
      ctx!.strokeStyle = taupe; ctx!.lineWidth = 1.2; ctx!.globalAlpha = 0.55; ctx!.lineCap = 'round'; ctx!.lineJoin = 'round'
      for (const c of curvasRef.current) {
        ctx!.beginPath(); c.forEach(([nx, ny], k) => (k ? ctx!.lineTo(nx * w, ny * h) : ctx!.moveTo(nx * w, ny * h))); ctx!.stroke()
      }
      // rastro e anel do toque
      s.rastro = s.rastro.filter((p) => agora - p.t < 800)
      ctx!.strokeStyle = grafite; ctx!.lineWidth = 1
      for (let k = 1; k < s.rastro.length; k++) {
        const a = s.rastro[k - 1], b = s.rastro[k]
        ctx!.globalAlpha = Math.max(0, 1 - (agora - b.t) / 800) * 0.8
        ctx!.beginPath(); ctx!.moveTo(a.x, a.y); ctx!.lineTo(b.x, b.y); ctx!.stroke()
      }
      if (ativo && forca > 0.05) {
        ctx!.globalAlpha = forca
        ctx!.beginPath(); ctx!.arc(pos.x, pos.y, 22, 0, Math.PI * 2); ctx!.stroke()
        ctx!.fillStyle = grafite; ctx!.beginPath(); ctx!.arc(pos.x, pos.y, 3, 0, Math.PI * 2); ctx!.fill()
      }
      ctx!.globalAlpha = 1
    }
    redesenhar.current = () => desenhar()

    let antes = performance.now()
    function quadro(agora: number) {
      const dt = Math.min(64, agora - antes); antes = agora
      pos.x += (alvo.x - pos.x) * 0.2; pos.y += (alvo.y - pos.y) * 0.2
      // entra rápido; sai em ≈ 1,2 s
      forca = ativo ? Math.min(1, forca + dt / 200) : Math.max(0, forca - dt / 1200)
      desenhar(agora)
      raf = ativo || forca > 0 || s.rastro.length ? requestAnimationFrame(quadro) : 0
    }
    const animar = () => { if (!raf) { antes = performance.now(); raf = requestAnimationFrame(quadro) } }

    const mover = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && e.type === 'pointermove' && !(e.buttons & 1) && !ativo) return
      const r = canvas.getBoundingClientRect()
      alvo.x = e.clientX - r.left; alvo.y = e.clientY - r.top
      if (!ativo && forca === 0) { pos.x = alvo.x; pos.y = alvo.y }
      ativo = true
      s.rastro.push({ x: alvo.x, y: alvo.y, t: performance.now() })
      if (s.rastro.length > 60) s.rastro.shift()
      animar()
    }
    const soltar = (e: PointerEvent) => { if (e.pointerType !== 'mouse') { ativo = false; animar() } }
    const sair = () => { ativo = false; animar() }

    tamanho(); desenhar()
    const aoRedimensionar = () => { tamanho(); desenhar() }
    window.addEventListener('resize', aoRedimensionar)
    const tema = new MutationObserver(() => desenhar())
    tema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] })
    const escuro = window.matchMedia('(prefers-color-scheme: dark)')
    escuro.addEventListener('change', aoRedimensionar)
    if (ligado) {
      window.addEventListener('pointermove', mover, { passive: true })
      window.addEventListener('pointerdown', mover, { passive: true })
      window.addEventListener('pointerup', soltar, { passive: true })
      window.addEventListener('pointercancel', soltar, { passive: true })
      document.documentElement.addEventListener('pointerleave', sair)
    }
    return () => {
      cancelAnimationFrame(raf); tema.disconnect(); s.rastro = []
      window.removeEventListener('resize', aoRedimensionar); escuro.removeEventListener('change', aoRedimensionar)
      window.removeEventListener('pointermove', mover); window.removeEventListener('pointerdown', mover)
      window.removeEventListener('pointerup', soltar); window.removeEventListener('pointercancel', soltar)
      document.documentElement.removeEventListener('pointerleave', sair)
    }
  }, [ligado])

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 size-full pointer-events-none" />
})

export default FiosInterativos
