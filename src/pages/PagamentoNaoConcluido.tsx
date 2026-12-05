import { CATALOGO } from '../data/catalogo'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import CabecalhoPagina from '../components/CabecalhoPagina'
import Etapas from '../components/Etapas'
import Foto from '../components/Foto'
import { Atencao } from '../components/Ilustracoes'
import { reais, type Cor } from '../../shared/loja'

interface Resumo { numero: number; total: number; itens_pedido: { cor: Cor; ferragem: string; quantidade: number }[] }

const MOTIVOS = [
  'O banco recusou o cartão. Confira os dados ou use outro cartão.',
  'O tempo para pagar acabou antes de o pagamento ser feito.',
  'A página do Mercado Pago foi fechada antes de terminar.',
]

export default function PagamentoNaoConcluido() {
  const [params] = useSearchParams()
  const [p, setP] = useState<Resumo | null>(null)
  useEffect(() => { document.title = 'Pagamento não concluído — MELÔH' }, [])
  useEffect(() => {
    const id = params.get('pedido')
    if (!id) return
    fetch(`/api/pedido?id=${encodeURIComponent(id)}`).then((r) => (r.ok ? r.json() : null)).then(setP).catch(() => {})
  }, [params])

  const item = p?.itens_pedido[0]
  const qtd = p?.itens_pedido.reduce((s, i) => s + i.quantidade, 0) ?? 0

  return (
    <>
      <CabecalhoPagina titulo="Pagamento" voltarPara="/checkout/revisao" />
      <div className="mx-auto max-w-[560px] md:py-16">
        <Etapas atual={2} />
        <div className="px-5 py-8 md:px-0 flex flex-col gap-4">
          <Atencao />
          <h1 className="text-[28px] leading-[36px] md:text-[36px] md:leading-[44px] font-extralight">O pagamento não foi concluído</h1>
          <p className="text-[15px] leading-[24px] text-cacau">Nada foi cobrado, e a sua sacola continua salva. Você pode tentar de novo agora.</p>
          <div className="bg-linho rounded-[2px] px-[18px] py-4 flex flex-col gap-2.5">
            <h2 className="text-[14px] font-medium">O que pode ter acontecido</h2>
            <ul className="flex flex-col gap-2.5 text-[13px] leading-[20px] text-cacau">
              {MOTIVOS.map((m) => <li key={m} className="flex gap-2.5"><span aria-hidden="true">•</span>{m}</li>)}
            </ul>
          </div>
          {p && item && (
            <div className="border border-areia rounded-[2px] p-3.5 flex items-center gap-3.5">
              <Foto src={CATALOGO[item.cor].fotos[0]} alt="" className="size-14 rounded-[2px] shrink-0" />
              <div className="flex flex-col gap-0.5">
                <p className="text-[13px] font-medium">{qtd} {qtd === 1 ? 'bolsa' : 'bolsas'} MELÔH · {item.cor} · {item.ferragem}{p.itens_pedido.length > 1 ? ' e outras' : ''}</p>
                <p className="text-[12px] text-cacau">Pedido nº {p.numero} · {reais(p.total)}</p>
              </div>
            </div>
          )}
          <div className="pt-2 flex flex-col gap-3">
            <Link to="/checkout/revisao" className="btn btn-principal">Tentar pagar de novo</Link>
            <Link to="/checkout/revisao#pagamento" className="btn btn-contorno">Escolher outra forma de pagamento</Link>
            <p className="text-[13px] leading-[20px] text-taupe">Precisa de ajuda? Fale no <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="underline underline-offset-2">direct do Instagram @usemeloh</a>. Respondemos em até 5 dias, normalmente no mesmo dia.</p>
          </div>
        </div>
      </div>
    </>
  )
}
