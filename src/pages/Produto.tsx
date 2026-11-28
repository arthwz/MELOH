import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { CATALOGO } from '../data/catalogo'
import { CORES, FERRAGENS, MEDIDAS, PARCELAS_SEM_JUROS, PRECO_BOLSA, DESCONTO_PIX, DIAS_PRODUCAO, corDoSlug, reais, slugCor, type Ferragem } from '../../shared/loja'
import Foto from '../components/Foto'
import CalculoFrete from '../components/CalculoFrete'
import { useSacola } from '../state/sacola'
import NaoEncontrada from './NaoEncontrada'

export default function Produto() {
  const { cor: slug } = useParams()
  const cor = corDoSlug(slug)
  const nav = useNavigate()
  const { adicionar, cep } = useSacola()
  const info = cor ? CATALOGO[cor] : null
  const [ferragem, setFerragem] = useState<Ferragem>(info?.ferragemPadrao ?? 'Ônix')
  const [foto, setFoto] = useState(0)

  useEffect(() => { if (info) { setFerragem(info.ferragemPadrao); setFoto(0); document.title = `MELÔH ${info.cor} — bolsa de crochê` } }, [info])
  if (!cor || !info) return <NaoEncontrada />

  const pix = PRECO_BOLSA - Math.round(PRECO_BOLSA * DESCONTO_PIX)

  return (
    <div className="mx-auto max-w-6xl md:px-5 md:py-10 grid md:grid-cols-2 gap-8 md:gap-14">
      <section aria-label="Fotos">
        <Foto src={info.fotos[foto]} alt={info.alt} className="aspect-[4/5]" />
        <div className="flex gap-2 px-5 md:px-0 mt-3" role="group" aria-label="Escolher foto">
          {info.fotos.map((f, i) => (
            <button key={f} onClick={() => setFoto(i)} aria-label={`Foto ${i + 1} de ${info.fotos.length}`} aria-pressed={foto === i}
              className={`size-14 border ${foto === i ? 'border-grafite' : 'border-transparent'}`}>
              <Foto src={f} alt="" className="size-full" />
            </button>
          ))}
        </div>
      </section>

      <section className="px-5 md:px-0">
        <p className="rotulo">Bolsas / MELÔH</p>
        <h1 className="text-4xl font-extralight tracking-[0.1em] mt-2">MELÔH</h1>
        <p className="mt-3 text-xl">{reais(PRECO_BOLSA)} <span className="text-xs bg-argila px-2 py-1 align-middle ml-2">Pix {reais(pix)} · 10% off</span></p>
        <p className="text-cacau">ou {PARCELAS_SEM_JUROS}x de {reais(Math.floor(PRECO_BOLSA / PARCELAS_SEM_JUROS))} sem juros</p>

        <fieldset className="mt-8">
          <legend className="rotulo">Cor <span className="normal-case tracking-normal text-grafite ml-2">{cor}</span></legend>
          <div className="flex flex-wrap gap-2 mt-3">
            {CORES.map((c) => (
              <button key={c} onClick={() => nav(`/bolsa/${slugCor(c)}`, { replace: true })} aria-pressed={c === cor}
                className={`min-h-11 pl-2 pr-4 rounded-full flex items-center gap-2 border ${c === cor ? 'border-grafite border-[1.5px] font-medium bg-linho' : 'border-areia'}`}>
                <span className="size-6 rounded-full border border-black/10" style={{ background: CATALOGO[c].amostra }} aria-hidden="true" />{c}
              </button>
            ))}
          </div>
          <Link to="/quiz" className="link inline-block mt-3">Em dúvida? Descubra qual combina com você</Link>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="rotulo">Ferragem <span className="normal-case tracking-normal text-grafite ml-2">{ferragem}</span></legend>
          <div className="flex gap-2 mt-3">
            {FERRAGENS.map((f) => (
              <button key={f} onClick={() => setFerragem(f)} aria-pressed={f === ferragem}
                className={`min-h-11 px-4 rounded-full border ${f === ferragem ? 'border-grafite border-[1.5px] font-medium' : 'border-areia'}`}>{f}</button>
            ))}
          </div>
        </fieldset>

        <div className="bg-linho p-5 mt-8">
          <p className="rotulo">Feita para você</p>
          <p className="mt-2 mb-4">Prazo total: {DIAS_PRODUCAO} dias úteis de produção mais o prazo do frete para o seu CEP.</p>
          <CalculoFrete quantidade={1} cepInicial={cep} />
          <p className="text-cacau text-xs mt-3">Frete grátis em compras acima de R$ 700.</p>
        </div>

        <button className="btn btn-principal w-full mt-6" onClick={() => { adicionar(cor, ferragem); nav('/sacola') }}>Adicionar à sacola</button>
        <a className="link block text-center mt-4" href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer">Dúvida? Fale no direct do Instagram</a>

        <dl className="mt-10 border-t border-fio pt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          <dt className="text-cacau">Medidas</dt><dd>Largura {MEDIDAS.largura} × altura {MEDIDAS.altura} × profundidade {MEDIDAS.profundidade} cm</dd>
          <dt className="text-cacau">Material</dt><dd>Fio de malha (65% poliéster, 35% viscose)</dd>
          <dt className="text-cacau">Ferragem</dt><dd>Dourada ou ônix, à sua escolha</dd>
        </dl>
        <Link to="/trocas" className="link inline-block mt-6">Ler a política de trocas</Link>
      </section>
    </div>
  )
}
