import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

/** Curva em coordenadas normalizadas (0–1) da tela. */
export type Curva = [number, number][]
export type FiosHandle = { capturar: (x: number, y: number) => Curva }

/*
 * Fundo do quiz (Figma › Experiência — interação e por quê), versão 2:
 * - 36 fios (18 em aparelhos mais fracos) com um "clima" lento por pergunta:
 *   0 onda subindo · 1 balanço lateral · 2 brilho passando · 3 fios que se juntam no centro.
 *   Ao trocar de pergunta, um clima se transforma no outro em ≈ 1 s.
 * - O dedo/cursor empurra os fios de forma contínua (sem salto ao cruzar o fio),
 *   com mola macia; o rastro some em ≈ 0,8 s.
 * - Cada resposta transforma o rastro numa curva taupe que fica no fundo.
 * Decorativo (aria-hidden). Desligado, os fios ficam parados. Pausa com a aba escondida.
 */
const FiosInterativos = forwardRef<FiosHandle, { ligado: boolean; curvas: Curva[]; clima: number }>(function FiosInterativos({ ligado, curvas, clima }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const estado = useRef({ w: 0, h: 0, rastro: [] as { x: number; y: number; t: number }[] })
  const curvasRef = useRef(curvas)
  const climaRef = useRef(clima)
  const redesenhar = useRef<() => void>(() => {})
  curvasRef.current = curvas
  climaRef.current = clima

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
    const NFIOS = (navigator.hardwareConcurrency || 8) <= 4 ? 18 : 36
    const PASSO_Y = 14, RAIO = 90, EMPURRAO = 34
    let pontos: { o: number; v: number }[][] = []
    const peso = [0, 0, 0, 0]; peso[climaRef.current] = 1
    let raf = 0, forca = 0, ativo = false
    const alvo = { x: -9999, y: -9999 }, pos = { x: -9999, y: -9999 }
    const css = (v: string, pad: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || pad
    let cores = { areia: '', taupe: '', grafite: '' }
    const lerCores = () => { cores = { areia: css('--c-areia', '#D9C7B0'), taupe: css('--c-taupe', '#77604A'), grafite: css('--c-grafite', '#1A1A1A') } }

    function tamanho() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      s.w = canvas!.clientWidth; s.h = canvas!.clientHeight
      canvas!.width = s.w * dpr; canvas!.height = s.h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.ceil((s.h + 2 * PASSO_Y) / PASSO_Y) + 1
      pontos = Array.from({ length: NFIOS }, () => Array.from({ length: n }, () => ({ o: 0, v: 0 })))
    }

    function desenhar(agora: number, mover: boolean) {
      const { w, h } = s
      const t = agora / 1000
      ctx!.clearRect(0, 0, w, h)
      ctx!.lineJoin = 'round'; ctx!.lineCap = 'round'
      const passo = w / NFIOS
      const brilhoX = ((t / 7) % 1) * (w + 240) - 120
      for (let i = 0; i < NFIOS; i++) {
        const x0 = passo * (i + 0.5), linha = pontos[i]
        const db = (x0 - brilhoX) / 70
        ctx!.globalAlpha = mover ? 0.6 + peso[2] * 0.4 * Math.exp(-db * db) : 0.7
        ctx!.strokeStyle = cores.areia; ctx!.lineWidth = 1
        ctx!.beginPath()
        let px = 0, py = 0
        for (let k = 0; k < linha.length; k++) {
          const y = -PASSO_Y + k * PASSO_Y
          let x = x0 + Math.sin(y / 170 + i * 0.45) * 4
          if (mover) {
            // climas de cada pergunta
            const onda = Math.sin(y / 90 + t * 0.9 + i * 0.25) * 6
            const balanco = Math.sin(t * 0.55 + y / 400) * 10 * Math.sin(Math.PI * Math.min(1, Math.max(0, y / h)))
            const respiro = Math.sin(y / 170 + i * 0.45 + t * 0.4) * 3
            const nx = (x0 - w / 2) / (w / 2)
            const junta = -nx * Math.max(0, Math.sin(t * 0.45)) * 12 * Math.exp(-(((y - h / 2) / (h * 0.45)) ** 2))
            x = x0 + peso[0] * onda + peso[1] * balanco + peso[2] * respiro + peso[3] * junta
            // empurrão contínuo do dedo, com mola
            const dx = x0 - pos.x, dy = y - pos.y
            const g = (dx / RAIO) * Math.exp(0.5 - (dx * dx + dy * dy) / (2 * RAIO * RAIO))
            const p = linha[k]
            p.v += (forca * g * EMPURRAO - p.o) * 0.09; p.v *= 0.8; p.o += p.v
            x += p.o
          }
          if (k === 0) ctx!.moveTo(x, y); else ctx!.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2)
          px = x; py = y
        }
        ctx!.lineTo(px, py); ctx!.stroke()
      }
      // curvas das respostas
      ctx!.strokeStyle = cores.taupe; ctx!.lineWidth = 1.2; ctx!.globalAlpha = 0.55
      for (const c of curvasRef.current) {
        ctx!.beginPath(); c.forEach(([nx, ny], k) => (k ? ctx!.lineTo(nx * w, ny * h) : ctx!.moveTo(nx * w, ny * h))); ctx!.stroke()
      }
      // rastro suavizado
      s.rastro = s.rastro.filter((p) => agora - p.t < 800)
      ctx!.strokeStyle = cores.grafite; ctx!.lineWidth = 1.2
      for (let k = 2; k < s.rastro.length; k++) {
        const a = s.rastro[k - 2], b = s.rastro[k - 1], c = s.rastro[k]
        ctx!.globalAlpha = Math.pow(Math.max(0, 1 - (agora - c.t) / 800), 1.6) * 0.55
        ctx!.beginPath(); ctx!.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); ctx!.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2); ctx!.stroke()
      }
      ctx!.globalAlpha = 1
    }

    function quadro(agora: number) {
      for (let k = 0; k < 4; k++) peso[k] += ((k === climaRef.current ? 1 : 0) - peso[k]) * 0.03
      pos.x += (alvo.x - pos.x) * 0.12; pos.y += (alvo.y - pos.y) * 0.12
      forca += ((ativo ? 1 : 0) - forca) * (ativo ? 0.08 : 0.035)
      desenhar(agora, true)
      raf = requestAnimationFrame(quadro)
    }
    const iniciar = () => { if (ligado && !raf && !document.hidden) raf = requestAnimationFrame(quadro) }
    const parar = () => { cancelAnimationFrame(raf); raf = 0 }
    redesenhar.current = () => { if (!raf) desenhar(performance.now(), false) }

    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.type === 'pointermove' && !ativo) return
      const r = canvas.getBoundingClientRect()
      alvo.x = e.clientX - r.left; alvo.y = e.clientY - r.top
      if (!ativo && forca < 0.02) { pos.x = alvo.x; pos.y = alvo.y }
      ativo = true
      s.rastro.push({ x: alvo.x, y: alvo.y, t: performance.now() })
      if (s.rastro.length > 60) s.rastro.shift()
    }
    const soltar = (e: PointerEvent) => { if (e.pointerType !== 'mouse') ativo = false }
    const sair = () => { ativo = false }
    const visibilidade = () => (document.hidden ? parar() : iniciar())
    const aoRedimensionar = () => { tamanho(); redesenhar.current() }
    const aoTema = () => { lerCores(); redesenhar.current() }

    lerCores(); tamanho()
    if (ligado) iniciar(); else desenhar(performance.now(), false)
    window.addEventListener('resize', aoRedimensionar)
    const tema = new MutationObserver(aoTema)
    tema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] })
    const escuro = window.matchMedia('(prefers-color-scheme: dark)')
    escuro.addEventListener('change', aoTema)
    if (ligado) {
      window.addEventListener('pointermove', mover, { passive: true })
      window.addEventListener('pointerdown', mover, { passive: true })
      window.addEventListener('pointerup', soltar, { passive: true })
      window.addEventListener('pointercancel', soltar, { passive: true })
      document.documentElement.addEventListener('pointerleave', sair)
      document.addEventListener('visibilitychange', visibilidade)
    }
    return () => {
      parar(); tema.disconnect(); s.rastro = []
      window.removeEventListener('resize', aoRedimensionar); escuro.removeEventListener('change', aoTema)
      window.removeEventListener('pointermove', mover); window.removeEventListener('pointerdown', mover)
      window.removeEventListener('pointerup', soltar); window.removeEventListener('pointercancel', soltar)
      document.documentElement.removeEventListener('pointerleave', sair)
      document.removeEventListener('visibilitychange', visibilidade)
    }
  }, [ligado])

  return <canvas ref={canvasRef} aria-hidden="true" className="fixed inset-0 size-full pointer-events-none" />
})

export default FiosInterativos
