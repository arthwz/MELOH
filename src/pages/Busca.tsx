import { useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { CATALOGO } from '../data/catalogo'
import { FAQ } from '../data/faq'
import { CORES, DESCONTO_PIX, PRECO_BOLSA, reais, slugCor, type Cor } from '../../shared/loja'
import Foto from '../components/Foto'

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

const SUGESTOES = [
  { t: 'Cores', q: 'cores' }, { t: 'Ferragem', q: 'ferragem' }, { t: 'Prazo de produção', q: 'prazo' },
  { t: 'Frete', q: 'frete' }, { t: 'Trocas', q: 'troca' }, { t: 'Cuidados', q: 'cuidar' },
]
/** Palavras que trazem todas as bolsas. */
const GERAIS = ['bolsa', 'bolsas', 'croche', 'cores', 'cor', 'ferragem', 'dourada', 'onix', 'corrente', 'meloh', 'preco']

const PAGINAS = [
  { t: 'Trocas e devoluções', to: '/trocas', chaves: 'troca trocar devolucao devolver estorno reembolso' },
  { t: 'Acompanhar pedido', to: '/acompanhar', chaves: 'pedido acompanhar rastreio rastreamento entrega status' },
  { t: 'Termos de compra', to: '/termos', chaves: 'termos pagamento pix cartao boleto parcelamento parcela entrega frete prazo' },
  { t: 'Privacidade', to: '/privacidade', chaves: 'privacidade dados lgpd cookies' },
  { t: 'Sobre a MELÔH', to: '/sobre', chaves: 'sobre historia andrea material fio forro medidas tamanho' },
  { t: 'Sustentabilidade', to: '/sustentabilidade', chaves: 'sustentabilidade sustentavel cuidados cuidar limpar lavar durabilidade fio reciclado embalagem' },
  { t: 'Descubra a sua', to: '/quiz', chaves: 'quiz descubra duvida qual cor escolher' },
]

export default function Busca() {
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const campo = useRef<HTMLInputElement>(null)
  useEffect(() => { document.title = q ? `Busca: ${q} — MELÔH` : 'Busca — MELÔH' }, [q])
  useEffect(() => { campo.current?.focus() }, [])

  const { bolsas, ajuda } = useMemo(() => {
    const n = normalizar(q)
    if (!n) return { bolsas: [] as Cor[], ajuda: [] as { t: string; to: string; d?: string }[] }
    const termos = n.split(/\s+/)
    const bolsas = CORES.filter((c) => termos.some((t) => normalizar(c).startsWith(t) || normalizar(c).includes(t) && t.length > 2))
    const gerais = termos.some((t) => GERAIS.some((g) => g.startsWith(t) && t.length > 2))
    const faq = FAQ.filter((f) => termos.every((t) => normalizar(f.p + ' ' + f.r).includes(t))).map((f) => ({ t: f.p, d: f.r, to: '/#perguntas' }))
    const paginas = PAGINAS.filter((p) => termos.some((t) => t.length > 2 && normalizar(p.t + ' ' + p.chaves).includes(t))).map((p) => ({ t: p.t, to: p.to, d: undefined as string | undefined }))
    return { bolsas: bolsas.length ? bolsas : gerais ? [...CORES] : [], ajuda: [...faq, ...paginas] }
  }, [q])

  const total = bolsas.length + ajuda.length
  const pix = reais(Math.round(PRECO_BOLSA * (1 - DESCONTO_PIX)))
  const buscar = (v: string) => setParams(v ? { q: v } : {}, { replace: true })

  return (
    <div className="mx-auto max-w-[880px] md:py-12">
      <div className="px-4 pl-2 md:px-0 py-2.5 md:py-0 flex items-center gap-2 border-b border-fio md:border-0">
        <button onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))} aria-label="Voltar" className="md:hidden size-11 grid place-items-center shrink-0">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <form role="search" onSubmit={(e) => { e.preventDefault(); campo.current?.blur() }} className="flex-1 h-[47px] md:h-14 rounded-3xl md:rounded-[28px] border border-grafite flex items-center gap-2.5 pl-3.5 pr-3 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-grafite">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="shrink-0"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
          <label htmlFor="busca" className="sr-only">Buscar na MELÔH</label>
          <input id="busca" ref={campo} type="search" value={q} onChange={(e) => buscar(e.target.value)} placeholder="Buscar na MELÔH" enterKeyHint="search" autoComplete="off"
            className="flex-1 min-w-0 bg-transparent text-[15px] placeholder:text-[#756C61] outline-none [&::-webkit-search-cancel-button]:hidden" />
          {q && (
            <button type="button" onClick={() => { buscar(''); campo.current?.focus() }} aria-label="Limpar a busca" className="size-11 -mr-2 grid place-items-center shrink-0">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          )}
        </form>
      </div>

      <div className="px-5 md:px-0 pt-6 md:pt-10 pb-10 flex flex-col gap-7">
        {!q ? (
          <>
            <section className="flex flex-col gap-3">
              <h2 className="rotulo !text-taupe">Buscas comuns</h2>
              <ul className="flex flex-wrap gap-2">
                {SUGESTOES.map((s) => <li key={s.t}><button onClick={() => buscar(s.q)} className="min-h-10 px-4 rounded-[22px] border border-areia text-[13px] hover:border-grafite">{s.t}</button></li>)}
              </ul>
            </section>
            <section className="flex flex-col gap-3">
              <h2 className="rotulo !text-taupe">Procurar por cor</h2>
              <ul className="flex flex-wrap gap-2">
                {CORES.map((c) => (
                  <li key={c}><Link to={`/bolsa/${slugCor(c)}`} className="chip hover:border-grafite"><span className="amostra" style={{ background: CATALOGO[c].amostra }} aria-hidden="true" />{c}</Link></li>
                ))}
              </ul>
            </section>
          </>
        ) : (
          <>
            <p className="text-[13px] text-cacau" role="status">{total === 0 ? `Nenhum resultado para “${q}”` : `${total} ${total === 1 ? 'resultado' : 'resultados'} para “${q}”`}</p>
            {bolsas.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="rotulo !text-taupe">Bolsas</h2>
                <ul className="grid md:grid-cols-2 gap-3">
                  {bolsas.map((c) => (
                    <li key={c}>
                      <Link to={`/bolsa/${slugCor(c)}`} className="border border-areia rounded-[2px] p-3 flex gap-4 items-center hover:border-grafite">
                        <Foto src={`/fotos/${slugCor(c)}-1.jpg`} alt="" className="w-[88px] h-[110px] rounded-[2px] shrink-0" />
                        <span className="flex flex-col gap-1">
                          <span className="text-[16px] font-medium">MELÔH {c}</span>
                          <span className="text-[13px]">{reais(PRECO_BOLSA).replace(',00', '')} · Pix {pix}</span>
                          <span className="text-[12px] text-cacau">Ferragem dourada ou ônix, à sua escolha.</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {ajuda.length > 0 && (
              <section className="flex flex-col gap-1">
                <h2 className="rotulo !text-taupe mb-2">Ajuda</h2>
                <ul className="divide-y divide-fio border-y border-fio">
                  {ajuda.map((a) => (
                    <li key={a.t}><Link to={a.to} className="py-3.5 flex flex-col gap-1 hover:text-taupe">
                      <span className="text-[14px] font-medium">{a.t}</span>
                      {a.d && <span className="text-[12px] leading-[18px] text-cacau line-clamp-2">{a.d}</span>}
                    </Link></li>
                  ))}
                </ul>
              </section>
            )}
            <div className="bg-linho rounded-[2px] px-4 py-3.5 flex flex-col gap-1">
              <p className="text-[13px] font-medium">Não achou o que procurava?</p>
              <p className="text-[12px] text-cacau">Chame no <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="underline underline-offset-2">direct @usemeloh</a>. Respondemos em até 5 dias, normalmente no mesmo dia.</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
