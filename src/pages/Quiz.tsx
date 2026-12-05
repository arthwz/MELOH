import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CATALOGO } from '../data/catalogo'
import { DESCONTO_PIX, DIAS_PRODUCAO, PRECO_BOLSA, reais, slugCor, type Cor, type Ferragem } from '../../shared/loja'
import Foto from '../components/Foto'
import FiosInterativos, { type Curva, type FiosHandle } from '../components/FiosInterativos'

/* Regras do quiz (Figma › Experiência — perguntas, regras e pontos em aberto):
   - pergunta 2 (look) define a cor; "Quero que notem" na pergunta 4 leva à Verde;
   - pergunta 3 (brilho) define só a ferragem sugerida;
   - "Presente para alguém" na pergunta 1 muda o texto da pergunta 2 e do resultado. */

type Opcao = { t: string; cor?: Cor; ferragem?: Ferragem }
const PERGUNTAS: { titulo: string; tituloPresente?: string; dica: string; dicaPresente?: string; opcoes: Opcao[] }[] = [
  { titulo: 'Para onde ela vai com você?', dica: 'Escolha a que mais se repete na sua semana.', opcoes: [{ t: 'Trabalho e café' }, { t: 'Jantar e noite' }, { t: 'Fim de semana e viagem' }, { t: 'Presente para alguém' }] },
  {
    titulo: 'Como é o seu look de todo dia?', tituloPresente: 'Como é o estilo de quem vai receber?',
    dica: 'Pense no que você mais veste.', dicaPresente: 'Pense no que a pessoa mais veste.',
    opcoes: [{ t: 'Neutros e preto', cor: 'Preta' }, { t: 'Jeans e camiseta branca', cor: 'Off-white' }, { t: 'Tons terrosos', cor: 'Cappuccino' }, { t: 'Alfaiataria', cor: 'Azul' }],
  },
  { titulo: 'Qual brilho você mais usa nos acessórios?', tituloPresente: 'Qual brilho combina mais com quem vai receber?', dica: 'Pense nas joias e nos detalhes que você mais veste.', dicaPresente: 'Pense nas joias e nos detalhes que a pessoa mais usa.', opcoes: [{ t: 'Dourado', ferragem: 'Dourada' }, { t: 'Prateado e ônix', ferragem: 'Ônix' }] },
  { titulo: 'Quanto destaque você quer?', dica: 'Não existe resposta certa.', opcoes: [{ t: 'Discreta, combina com tudo' }, { t: 'Elegante, sem exagero' }, { t: 'Quero que notem', cor: 'Verde' }] },
]

const RESULTADO: Record<Cor, { texto: string; alt: Cor; motivo: string }> = {
  Azul: { texto: 'Elegante sem exagero. Serve do jantar à alfaiataria e fica bonita com as duas ferragens.', alt: 'Preta', motivo: 'Se você quer a opção mais discreta.' },
  Preta: { texto: 'Discreta e versátil: acompanha os neutros e o preto que você já usa, do trabalho ao jantar.', alt: 'Off-white', motivo: 'Se você quer algo mais claro e leve.' },
  'Off-white': { texto: 'Leve e clara, fecha o look de jeans e camiseta branca e vai bem no fim de semana.', alt: 'Cappuccino', motivo: 'Se você prefere um tom mais quente.' },
  Cappuccino: { texto: 'Um tom quente e suave, que conversa com as cores terrosas que você já veste.', alt: 'Off-white', motivo: 'Se você quer algo mais claro e leve.' },
  Verde: { texto: 'Para quem quer ser notada: a cor que mais chama atenção, sem perder a delicadeza do crochê.', alt: 'Azul', motivo: 'Se você quer cor, mas com menos destaque.' },
}

const Check = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.3" className="shrink-0">
    <circle cx="10" cy="10" r="8.5" /><path d="M6.6 10.2l2.3 2.2 4.5-4.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const Fechar = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} className="size-11 md:w-auto md:gap-1.5 md:text-[13px] md:font-medium grid md:flex place-items-center items-center" aria-label="Fechar o quiz">
    <span className="hidden md:inline" aria-hidden="true">Fechar</span>
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="md:size-3.5"><path d="M5 5l14 14M19 5L5 19" /></svg>
  </button>
)

/** "Sua trajetória": as curvas deixadas pelas respostas, ou uma curva padrão sem animação. */
/**
 * "Sua trajetória": um fio contínuo e suave que passa por um ponto por resposta.
 * A altura de cada ponto vem da opção escolhida, então cada combinação desenha uma curva diferente.
 * Três fios finos acompanham o principal, como fios de malha; o desenho aparece aos poucos.
 */
function Trajetoria({ respostas, animar }: { respostas: number[]; animar: boolean }) {
  const W = 350, H = 110, mx = 18
  const pts = respostas.map((r, i) => {
    const n = PERGUNTAS[i].opcoes.length
    const t = n > 1 ? r / (n - 1) : 0.5
    return [mx + (i * (W - 2 * mx)) / Math.max(1, respostas.length - 1), 22 + t * (H - 44)] as const
  })
  // Catmull-Rom → Bézier: curva que passa por todos os pontos, sem quinas
  const caminho = (dy: number) => {
    const q = pts.map(([x, y]) => [x, y + dy] as const)
    let d = `M${q[0][0]},${q[0][1]}`
    for (let i = 0; i < q.length - 1; i++) {
      const p0 = q[i - 1] ?? q[i], p1 = q[i], p2 = q[i + 1], p3 = q[i + 2] ?? p2
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
    }
    return d
  }
  const fios = [-6, -3, 3, 6]
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="w-full h-[110px] text-taupe" fill="none" strokeLinecap="round">
      <style>{`.traj-fio{stroke-dasharray:600;stroke-dashoffset:0}.traj-anim .traj-fio{animation:traj-desenha 1.6s cubic-bezier(.4,0,.2,1) both}.traj-anim .traj-ponto{animation:traj-ponto .4s ease both}@keyframes traj-desenha{from{stroke-dashoffset:600}}@keyframes traj-ponto{from{opacity:0;transform:scale(.4)}}`}</style>
      <g className={animar ? 'traj-anim' : ''}>
        {fios.map((dy, i) => <path key={dy} className="traj-fio" d={caminho(dy)} stroke="var(--c-areia)" strokeWidth="1" style={{ animationDelay: `${i * 0.08}s` }} />)}
        <path className="traj-fio" d={caminho(0)} stroke="currentColor" strokeWidth="1.6" />
        {pts.map(([x, y], i) => (
          <g key={i} className="traj-ponto" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${0.3 + i * 0.35}s` }}>
            <circle cx={x} cy={y} r="7" fill="var(--c-cru)" stroke="currentColor" strokeWidth="1.2" />
            <circle cx={x} cy={y} r="2.6" fill="currentColor" />
          </g>
        ))}
      </g>
    </svg>
  )
}

export default function Quiz() {
  const nav = useNavigate()
  const [respostas, setRespostas] = useState<number[]>([])
  const [marcada, setMarcada] = useState<number | null>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  const etapa = respostas.length
  const presente = respostas[0] === 3
  const fim = etapa === PERGUNTAS.length
  // Animação: começa ligada, a não ser que o sistema peça "reduzir movimento"; a escolha fica salva
  const [animacao, setAnimacao] = useState(() => {
    try { const s = localStorage.getItem('meloh-animacao'); if (s) return s === 'ligada' } catch { /* sem armazenamento */ }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const alternarAnimacao = () => setAnimacao((a) => {
    try { localStorage.setItem('meloh-animacao', a ? 'desligada' : 'ligada') } catch { /* sem armazenamento */ }
    return !a
  })
  const fios = useRef<FiosHandle>(null)
  const [curvas, setCurvas] = useState<Curva[]>([])

  useEffect(() => { document.title = fim ? 'Seu resultado — MELÔH' : `Descubra a sua · pergunta ${etapa + 1} de 4 — MELÔH` }, [etapa, fim])
  useEffect(() => { titulo.current?.focus() }, [etapa])

  const fechar = () => (window.history.length > 1 ? nav(-1) : nav('/'))
  const escolher = (i: number, e: React.MouseEvent<HTMLButtonElement>) => {
    setMarcada(i)
    if (animacao && fios.current) {
      // O rastro do gesto vira a curva desta resposta
      const b = e.currentTarget.getBoundingClientRect()
      const x = e.clientX || b.left + b.width * 0.85, y = e.clientY || b.top + b.height / 2
      const c = fios.current.capturar(x, y)
      setCurvas((cs) => [...cs.slice(0, etapa), c])
    }
    window.setTimeout(() => { setRespostas((r) => [...r, i]); setMarcada(null) }, animacao ? 260 : 0)
  }
  const voltar = () => { setRespostas((r) => r.slice(0, -1)); setCurvas((cs) => cs.slice(0, etapa - 1)) }
  const refazer = () => { setRespostas([]); setCurvas([]) }

  if (fim) {
    const escolhidas = respostas.map((r, i) => PERGUNTAS[i].opcoes[r])
    const cor: Cor = escolhidas[3].cor ?? escolhidas[1].cor ?? 'Azul'
    const ferragem: Ferragem = escolhidas[2].ferragem ?? CATALOGO[cor].ferragemPadrao
    const r = RESULTADO[cor]
    const linkCor = (c: Cor, f?: Ferragem) => `/bolsa/${slugCor(c)}${f ? `?ferragem=${encodeURIComponent(f)}` : ''}`
    return (
      <div className="min-h-dvh bg-cru">
        <div className="mx-auto max-w-[1440px] px-5 md:px-16 h-16 md:h-[88px] grid grid-cols-[44px_1fr_auto] md:grid-cols-[1fr_auto] items-center">
          <span className="md:hidden" />
          <p className="rotulo !text-taupe text-center md:hidden">Seu resultado</p>
          <span className="hidden md:block" />
          <Fechar onClick={fechar} />
        </div>
        <div className="mx-auto max-w-[1160px] md:px-16 md:pb-16 flex flex-col md:flex-row md:items-center gap-0 md:gap-20">
          <div className="px-5 md:px-0 md:w-[520px] shrink-0">
            <Foto src={CATALOGO[cor].fotos[0]} alt={CATALOGO[cor].alt} className="h-[300px] md:h-[620px] rounded-[2px]" />
          </div>
          <div className="flex-1 flex flex-col">
            <div className="px-5 pt-6 pb-2 md:p-0 flex flex-col gap-3">
              <p className="rotulo !text-taupe">{presente ? 'A bolsa que combina com quem vai receber' : 'A bolsa que combina com você'}</p>
              <h1 ref={titulo} tabIndex={-1} className="text-[34px] leading-[42px] md:text-[56px] md:leading-[64px] font-extralight outline-none">MELÔH {cor}</h1>
              <p className="text-[14px] leading-[22px] md:text-[15px] md:leading-[24px] text-cacau">{r.texto}</p>
              <p className="text-[12px] text-cacau">Ferragem sugerida: <strong className="font-semibold">{ferragem}</strong></p>
              <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-[18px] md:text-[22px] font-medium">{reais(PRECO_BOLSA).replace(',00', '')}</span>
                <span className="text-[12px] text-taupe">Pix {reais(Math.round(PRECO_BOLSA * (1 - DESCONTO_PIX)))}</span>
                <span className="text-[12px] text-cacau">Pronta em {DIAS_PRODUCAO} dias úteis</span>
              </p>
              {presente && <p className="text-[13px] leading-[20px] text-cacau">Toda bolsa vai em saquinho de veludo e caixa. No checkout, dá para adicionar uma sacola de presente.</p>}
            </div>
            <div className="px-5 pt-4 pb-2 md:px-0 flex flex-col gap-2.5">
              <h2 className="rotulo !text-taupe">Sua trajetória</h2>
              <Trajetoria respostas={respostas} animar={animacao} />
              <ul className="flex flex-wrap gap-2">
                {escolhidas.map((o) => <li key={o.t} className="px-3 py-1.5 rounded-xl border border-areia text-[12px] text-cacau">{o.t}</li>)}
              </ul>
            </div>
            <div className="px-5 pt-4 md:px-0">
              <div className="bg-linho rounded-[2px] p-4 flex items-center gap-3">
                <span aria-hidden="true" className="size-7 rounded-full shrink-0 border border-areia" style={{ background: CATALOGO[r.alt].amostra }} />
                <div className="flex-1 flex flex-col gap-0.5">
                  <p className="text-[13px] font-medium">Também combina: MELÔH {r.alt}</p>
                  <p className="text-[12px] text-cacau">{r.motivo}</p>
                </div>
                <Link to={linkCor(r.alt)} className="text-[12px] font-medium text-taupe underline underline-offset-4" aria-label={`Ver a bolsa ${r.alt.toLowerCase()}`}>Ver</Link>
              </div>
            </div>
            <div className="px-5 pt-4 pb-8 md:px-0 md:pt-6 grid md:flex gap-3">
              <Link to={linkCor(cor, ferragem)} className="btn btn-principal md:px-10 whitespace-nowrap">Ver a bolsa {cor.toLowerCase()}</Link>
              <button onClick={refazer} className="btn btn-contorno md:px-10 whitespace-nowrap">Refazer as perguntas</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const p = PERGUNTAS[etapa]
  return (
    <div className="relative min-h-dvh bg-cru flex flex-col overflow-hidden">
      <FiosInterativos ref={fios} ligado={animacao} curvas={curvas} clima={etapa} />
      <div className="relative mx-auto w-full max-w-[1440px] px-5 pt-5 md:px-16 md:pt-0 md:h-[88px] md:grid md:grid-cols-[1fr_auto_1fr] md:items-center">
        <Link to="/" className="hidden md:block text-[28px] font-extralight tracking-[.08em] w-fit" aria-label="MELÔH, página inicial">MELÔH</Link>
        <div className="md:flex md:items-center md:gap-4">
          <div className="grid grid-cols-[44px_1fr_44px] items-center md:block">
            <span className="md:hidden"><Fechar onClick={fechar} /></span>
            <p className="rotulo !text-taupe text-center" aria-live="polite">Pergunta {etapa + 1} de {PERGUNTAS.length}</p>
            <span />
          </div>
          <ol className="mt-3.5 md:mt-0 grid grid-cols-4 gap-1.5 md:w-[280px]" aria-hidden="true">
            {PERGUNTAS.map((_, i) => <li key={i} className={`h-0.5 ${i <= etapa ? 'bg-grafite' : 'bg-areia'}`} />)}
          </ol>
        </div>
        <div className="hidden md:flex justify-end"><Fechar onClick={fechar} /></div>
      </div>

      <div key={etapa} className={`${animacao ? 'animate-aparecer ' : ''}relative flex-1 mx-auto w-full max-w-[860px] px-5 pt-10 md:pt-[110px] flex flex-col gap-3 md:items-center md:text-center`}>
        <h1 ref={titulo} tabIndex={-1} className="text-[26px] leading-[32px] md:text-[44px] md:leading-[52px] font-extralight outline-none">{presente && p.tituloPresente ? p.tituloPresente : p.titulo}</h1>
        <p className="text-[13px] text-cacau">{presente && p.dicaPresente ? p.dicaPresente : p.dica}</p>
        <ul className={`mt-3.5 md:mt-8 w-full grid gap-3 ${p.opcoes.length > 3 ? 'md:grid-cols-2' : p.opcoes.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
          {p.opcoes.map((o, i) => {
            const sel = marcada === i
            return (
              <li key={o.t}>
                <button onClick={(e) => marcada === null && escolher(i, e)} aria-pressed={sel}
                  className={`w-full min-h-[58px] md:min-h-[78px] px-[18px] md:px-6 rounded-[2px] border text-left text-[15px] font-medium flex items-center justify-between gap-3 ${sel ? 'border-grafite bg-linho' : 'border-areia bg-cru/90 hover:border-grafite'}`}>
                  {o.t}{sel && <Check />}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="relative px-5 pb-8 pt-10 flex flex-col md:flex-row md:justify-center items-center gap-x-3 gap-y-1 text-[12px] text-cacau">
        {animacao
          ? <p aria-hidden="true"><span className="md:hidden">Os fios acompanham o seu dedo.</span><span className="hidden md:inline">Os fios acompanham o seu cursor.</span></p>
          : <p>Animação desligada.</p>}
        <button onClick={alternarAnimacao} aria-pressed={!animacao} className="font-medium text-taupe underline underline-offset-4 min-h-11 md:min-h-0">
          {animacao ? 'Desligar animação' : 'Ligar animação'}
        </button>
        {etapa === 0
          ? <><span aria-hidden="true" className="hidden md:inline">·</span><Link to="/#cores" className="font-medium text-taupe underline underline-offset-4 min-h-11 md:min-h-0 grid place-items-center">Prefiro ver todas as cores</Link></>
          : <><span aria-hidden="true" className="hidden md:inline">·</span><button onClick={voltar} className="font-medium text-taupe underline underline-offset-4 min-h-11 md:min-h-0">Voltar</button></>}
      </div>
    </div>
  )
}
