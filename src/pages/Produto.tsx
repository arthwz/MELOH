import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { CATALOGO } from '../data/catalogo'
import { CORES, FERRAGENS, MEDIDAS, PARCELAS_SEM_JUROS, PRECO_BOLSA, DESCONTO_PIX, DIAS_PRODUCAO, corDoSlug, reais, slugCor, type Ferragem } from '../../shared/loja'
import Foto from '../components/Foto'
import CalculoFrete from '../components/CalculoFrete'
import { useSacola } from '../state/sacola'
import NaoEncontrada from './NaoEncontrada'

const COR_FERRAGEM: Record<Ferragem, string> = {
  'Ônix': 'linear-gradient(135deg,#6B6B6B,#1F1F1F 60%,#4A4A4A)',
  Dourada: 'linear-gradient(135deg,#F3DE9A,#B8892E 60%,#E9C873)',
}

const FICHA: [string, string][] = [
  ['Medidas', `Largura ${MEDIDAS.largura} × altura ${MEDIDAS.altura} × profundidade ${MEDIDAS.profundidade} cm`],
  ['Material', 'Fio de malha (65% poliéster, 35% viscose)'],
  ['Forro', 'Tecido em crepe'],
  ['Alça', 'Banhada'],
  ['Ferragem', 'Dourada ou ônix, à sua escolha'],
  ['Indicada para', 'Itens leves'],
]

function Sanfona({ titulo, children, inicial = true }: { titulo: string; children: React.ReactNode; inicial?: boolean }) {
  const [aberta, setAberta] = useState(inicial)
  const id = `sec-${titulo.replace(/\W+/g, '-')}`
  return (
    <div className="border-b border-fio">
      <h2>
        <button className="w-full min-h-11 py-[18px] md:py-5 flex justify-between items-center text-left" aria-expanded={aberta} aria-controls={id} onClick={() => setAberta(!aberta)}>
          <span className="text-[12px] font-medium uppercase tracking-[.14em] md:tracking-[.12em]">{titulo}</span>
          <span aria-hidden="true" className="text-[18px] font-light">{aberta ? '–' : '+'}</span>
        </button>
      </h2>
      <div id={id} hidden={!aberta} className="pb-[18px] md:pb-5 -mt-1.5">{children}</div>
    </div>
  )
}

export default function Produto() {
  const { cor: slug } = useParams()
  const cor = corDoSlug(slug)
  const nav = useNavigate()
  const { adicionar, cep } = useSacola()
  const info = cor ? CATALOGO[cor] : null
  const [params] = useSearchParams()
  const [ferragem, setFerragem] = useState<Ferragem>(info?.ferragemPadrao ?? 'Ônix')
  const [foto, setFoto] = useState(0)
  const trilho = useRef<HTMLDivElement>(null)

  useEffect(() => { if (info) { const f = params.get('ferragem'); setFerragem(FERRAGENS.includes(f as Ferragem) ? (f as Ferragem) : info.ferragemPadrao); setFoto(0); trilho.current?.scrollTo({ left: 0 }); document.title = `MELÔH ${info.cor} — bolsa de crochê` } }, [info])
  if (!cor || !info) return <NaoEncontrada />

  const pix = PRECO_BOLSA - Math.round(PRECO_BOLSA * DESCONTO_PIX)
  const parcela = reais(Math.floor(PRECO_BOLSA / PARCELAS_SEM_JUROS))
  const preco = reais(PRECO_BOLSA).replace(',00', '')
  const irPara = (i: number) => { setFoto(i); const t = trilho.current; if (t) t.scrollTo({ left: i * t.clientWidth, behavior: 'smooth' }) }
  const comprar = () => { adicionar(cor, ferragem); nav('/sacola') }
  const outras = CORES.filter((c) => c !== cor)

  return (
    <div className="pb-[84px] md:pb-0">
      <div className="mx-auto max-w-[1440px] md:px-16 md:pt-8 md:pb-[72px] md:flex md:gap-16 md:items-start">
        {/* Galeria */}
        <section aria-label="Fotos da bolsa" className="md:w-[704px] md:shrink-0 md:sticky md:top-6">
          <div className="relative">
            <div ref={trilho} className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] h-[470px] md:h-[820px]"
              onScroll={(e) => { const t = e.currentTarget; setFoto(Math.round(t.scrollLeft / t.clientWidth)) }}>
              {info.fotos.map((f, i) => (
                <Foto key={f} src={f} alt={f.endsWith('-modelo.jpg') ? `Modelo usando a ${info.alt.charAt(0).toLowerCase()}${info.alt.slice(1)}, no ombro` : i === 0 ? info.alt : `${info.alt}, foto ${i + 1}`} className="snap-start shrink-0 w-full h-full" />
              ))}
            </div>
            <button onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))} aria-label="Voltar"
              className="md:hidden absolute top-3 left-3 size-11 rounded-full bg-[#FBF8F3] text-[#1A1A1A] grid place-items-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <Link to="/sacola" aria-label="Sacola" className="md:hidden absolute top-3 right-3 size-11 rounded-full bg-[#FBF8F3] text-[#1A1A1A] grid place-items-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M5.5 8h13l-1 12.5h-11L5.5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
            </Link>
            <p className="md:hidden absolute bottom-3 right-3 rounded-full bg-[#FBF8F3] text-[#1A1A1A] px-3 py-1.5 text-[12px] leading-[15px] font-medium tracking-[.06em]" aria-live="polite">{foto + 1} / {info.fotos.length}</p>
          </div>
          <div className="flex items-center gap-2 md:gap-3 px-6 pt-2.5 md:px-0 md:pt-4" role="group" aria-label="Escolher foto">
            {info.fotos.map((f, i) => (
              <button key={f} onClick={() => irPara(i)} aria-label={`Ver foto ${i + 1} de ${info.fotos.length}`} aria-pressed={foto === i}
                className={`size-14 md:size-20 rounded-[6px] md:rounded-none overflow-hidden ${foto === i ? 'outline outline-1 md:outline-[1.5px] outline-grafite' : ''}`}>
                <Foto src={f} alt="" className="size-full" />
              </button>
            ))}
            <span className="hidden md:inline text-[12px] font-medium ml-1" aria-hidden="true">{foto + 1} / {info.fotos.length}</span>
          </div>
        </section>

        {/* Informações */}
        <section className="md:flex-1 md:pt-4 flex flex-col md:gap-7">
          <p className="hidden md:block rotulo !tracking-[.12em]">Bolsas&nbsp;&nbsp;/&nbsp;&nbsp;MELÔH</p>
          <div className="flex flex-col gap-2.5 px-6 pt-7 pb-6 md:p-0">
            <h1 className="text-[34px] leading-[40px] md:text-[48px] md:leading-[56px] font-extralight tracking-[.1em] md:tracking-[-.01em]">MELÔH</h1>
            <div className="flex items-center gap-3 md:gap-3.5">
              <p className="text-[26px] md:text-[30px] font-light">{preco}</p>
              <p className="text-[12px] font-medium rounded-full md:rounded-[2px] bg-areia md:bg-argila text-[#1A1A1A] md:text-taupe px-3 md:px-2.5 py-1.5 md:py-[5px]">Pix {reais(pix)} · 10% off</p>
            </div>
            <p className="text-[13px] md:text-[14px] text-cacau">ou {PARCELAS_SEM_JUROS}x de {parcela} sem juros</p>
          </div>
          <hr className="hidden md:block border-fio" />

          <fieldset className="border-t border-fio md:border-0 px-6 pt-[22px] pb-2 md:p-0 flex flex-col gap-3.5">
            <legend className="sr-only">Cor</legend>
            <p className="flex items-center gap-2 md:gap-3" aria-hidden="true">
              <span className="rotulo md:!text-cacau">Cor</span><span className="text-[14px] md:text-[15px] font-medium">{cor}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {CORES.map((c) => (
                <button key={c} onClick={() => nav(`/bolsa/${slugCor(c)}`, { replace: true })} aria-pressed={c === cor} className="chip">
                  <span className="amostra" style={{ background: CATALOGO[c].amostra }} aria-hidden="true" />{c}
                </button>
              ))}
            </div>
            <Link to="/quiz" className="text-[12px] md:text-[13px] font-medium text-taupe underline underline-offset-4 w-fit min-h-11 md:min-h-0 flex items-center">Em dúvida? Descubra qual combina com você</Link>
          </fieldset>

          <fieldset className="px-6 pb-[26px] md:p-0 flex flex-col gap-3">
            <legend className="sr-only">Ferragem</legend>
            <p className="flex items-center gap-2 md:gap-3" aria-hidden="true">
              <span className="rotulo !tracking-[.14em] md:!text-cacau">Ferragem</span><span className="text-[14px] md:text-[15px] font-medium">{ferragem}</span>
            </p>
            <div className="flex gap-2.5">
              {FERRAGENS.slice().reverse().map((f) => (
                <button key={f} onClick={() => setFerragem(f)} aria-pressed={f === ferragem}
                  className={`inline-flex items-center gap-2 min-h-11 md:min-h-[37px] pl-2.5 pr-3.5 rounded-[20px] border text-[13px] ${f === ferragem ? 'border-[1.5px] border-grafite font-medium' : 'border-areia'} bg-cru`}>
                  <span className="size-[18px] rounded-full" style={{ background: COR_FERRAGEM[f] }} aria-hidden="true" />{f}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Feita para você */}
          <div className="px-6 pb-7 md:p-0">
            <div className="bg-linho border border-fio md:border-0 rounded-2xl md:rounded-[2px] px-5 py-[22px] md:p-6 flex flex-col gap-[18px]">
              <p className="rotulo md:!text-taupe">Feita para você</p>
              <ol className="grid grid-cols-3 gap-2 md:gap-4 relative" aria-label="Prazo">
                <span className="md:hidden absolute top-[6px] left-0 right-0 h-px bg-areia" aria-hidden="true" />
                {[['Hoje', 'Você faz o pedido'], [`${DIAS_PRODUCAO} dias úteis`, 'Feita à mão'], ['Prazo do frete', 'Calculado pelo CEP']].map(([t, d], i) => (
                  <li key={t} className="relative flex flex-col gap-[3px] md:gap-1.5 pt-[22px] md:pt-2 md:border-t-2 md:border-grafite">
                    <span className={`md:hidden absolute top-0 ${i === 0 ? 'left-0' : i === 1 ? 'left-1/2 -translate-x-1/2' : 'right-0'} size-3 rounded-full border border-grafite ${i === 0 ? 'bg-grafite' : 'bg-linho'}`} aria-hidden="true" />
                    <span className="text-[12px] md:text-[13px] leading-4 font-medium">{t}</span>
                    <span className="text-[12px] leading-4 text-cacau">{d}</span>
                  </li>
                ))}
              </ol>
              <CalculoFrete quantidade={1} cepInicial={cep} compacto />
              <p className="text-[12px] leading-4 md:leading-[18px] text-cacau">Prazo total: {DIAS_PRODUCAO} dias úteis de produção mais o prazo do frete para o seu CEP.</p>
              <p className="text-[12px] leading-4 md:leading-[18px] text-cacau">Frete grátis em compras acima de R$ 700.</p>
            </div>
          </div>

          <div className="px-6 pb-8 md:p-0 flex flex-col gap-4 items-center">
            <button className="hidden md:flex btn btn-principal w-full" onClick={comprar}>Adicionar à sacola</button>
            <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="flex items-center gap-2 min-h-11 md:min-h-0 text-[13px] font-medium md:text-taupe">
              <svg className="md:hidden" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" /></svg>
              Dúvida? Fale no direct do Instagram
            </a>
          </div>

          <div className="px-6 pb-4 md:p-0 md:border-t md:border-fio">
            <Sanfona titulo="Medidas e material">
              <dl className="grid grid-cols-[96px_1fr] gap-x-3 gap-y-2.5 md:gap-y-2">
                {FICHA.map(([k, v]) => <div key={k} className="contents"><dt className="text-[12px] text-cacau pt-px">{k}</dt><dd className="text-[13px] leading-[19px]">{v}</dd></div>)}
              </dl>
            </Sanfona>
            <Sanfona titulo="Cuidados">
              <p className="text-[13px] leading-5 text-cacau">Não molhar os metais nem usar produtos abrasivos. Limpar com pano macio, levemente umedecido com água e sabão neutro. Secar à sombra.</p>
              <Link to="/sustentabilidade" className="inline-block mt-3 text-[13px] font-medium md:text-taupe underline underline-offset-4">Como a MELÔH pensa a durabilidade</Link>
            </Sanfona>
            <Sanfona titulo="Troca e devolução">
              <p className="text-[13px] leading-5 text-cacau">Troca em até 30 dias corridos do recebimento, por outra cor. O frete da primeira troca é por nossa conta. Devolução em até 7 dias corridos, com frete por conta da MELÔH e estorno pelo mesmo meio de pagamento. A peça deve estar sem sinais de uso, com a TAG e o saquinho de veludo.</p>
              <Link to="/trocas" className="inline-block mt-3 text-[13px] font-medium md:text-taupe underline underline-offset-4">Ler a política completa</Link>
            </Sanfona>
          </div>
        </section>
      </div>

      {/* A bolsa no dia a dia */}
      <section className="bg-linho">
        <div className="mx-auto max-w-[1440px] px-6 pt-9 pb-10 md:px-16 md:py-[72px] flex flex-col gap-4 md:gap-7">
          <h2 className="rotulo md:!text-taupe">A bolsa no dia a dia</h2>
          <ul className="grid grid-cols-3 gap-2 md:gap-6">
            {[1, 2, 3].map((n) => <li key={n}><Foto src={`/fotos/cliente-${n}.jpg`} alt={`Cliente usando a bolsa MELÔH, foto ${n}`} className="h-[140px] md:h-[420px]" /></li>)}
          </ul>
        </div>
      </section>

      {/* Depoimento */}
      <section className="bg-linho md:bg-cru">
        <div className="mx-auto max-w-[1440px] px-5 py-12 md:px-16 md:py-24 flex flex-col gap-5 md:gap-9">
          <div className="flex flex-col gap-5 md:gap-4">
            <p className="rotulo !text-taupe !tracking-[.14em]">Quem já tem</p>
            <h2 className="text-[28px] leading-[36px] md:text-[44px] md:leading-[52px] font-light">O que dizem de quem já tem</h2>
          </div>
          <figure className="bg-cru md:bg-linho rounded-[2px] p-6 flex flex-col gap-4 md:max-w-[880px]">
            <span aria-hidden="true" className="text-[40px] leading-[28px] font-extralight text-taupe">“</span>
            <blockquote className="text-[15px] leading-[24px]">Estou apaixonada pela minha bolsa da MELÔH! A qualidade é impecável, o acabamento é perfeito e o design é sofisticado. Dá pra sentir o cuidado em cada detalhe, desde a embalagem até o cheirinho. É aquele tipo de peça que muda qualquer look.</blockquote>
            <figcaption className="text-[13px] font-medium text-cacau">Sara Fernandes</figcaption>
          </figure>
        </div>
      </section>

      {/* Outras cores */}
      <section className="mx-auto max-w-[1440px] pl-6 pt-9 pb-10 md:px-16 md:pt-[72px] md:pb-20 flex flex-col gap-4 md:gap-7">
        <h2 className="rotulo md:!text-taupe">Outras cores</h2>
        <ul className="flex md:grid md:grid-cols-4 gap-3 md:gap-6 overflow-x-auto snap-x pr-6 md:pr-0">
          {outras.map((c) => (
            <li key={c} className="snap-start shrink-0 w-[140px] md:w-auto">
              <Link to={`/bolsa/${slugCor(c)}`} className="flex flex-col gap-2 md:gap-3 group">
                <Foto src={CATALOGO[c].fotos[0]} alt={`Bolsa MELÔH ${c}`} className="h-[180px] md:h-[380px] group-hover:opacity-90" />
                <span className="flex items-center gap-2 text-[13px] md:text-[14px] font-medium">
                  <span className="md:hidden size-3 rounded-full border border-areia" style={{ background: CATALOGO[c].amostra }} aria-hidden="true" />{c}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Barra fixa (celular) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-cru border-t border-fio px-6 pt-3.5 pb-[26px] flex justify-between items-center">
        <div className="flex flex-col gap-0.5">
          <p className="text-[12px] text-cacau">MELÔH · {cor} · {ferragem}</p>
          <p className="text-[20px] leading-6 font-light">{preco}</p>
        </div>
        <button className="btn btn-principal px-8" onClick={comprar}>Adicionar</button>
      </div>
    </div>
  )
}
