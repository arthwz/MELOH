import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { reais, DIAS_PRODUCAO } from '../../shared/loja'
import Etapas from '../components/Etapas'
import { useSacola } from '../state/sacola'
import { checkout } from '../state/checkout'

interface Resumo {
  numero: number; status: string; forma_pagamento: 'pix' | 'cartao_ou_boleto'; total: number
  frete_servico: string | null; frete_prazo_dias: number | null
  itens_pedido: { cor: string; ferragem: string; quantidade: number }[]
}

export default function PedidoRecebido() {
  const { id } = useParams()
  const { limpar } = useSacola()
  const [p, setP] = useState<Resumo | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    document.title = 'Pedido — MELÔH'
    let vivo = true
    const buscar = async (tentativa = 0) => {
      try {
        const r = await fetch(`/api/pedido?id=${encodeURIComponent(id ?? '')}`)
        const d = await r.json()
        if (!r.ok) throw new Error(d.erro || 'Pedido não encontrado.')
        if (!vivo) return
        setP(d)
        if (d.status !== 'cancelado' && d.status !== 'pagamento_recusado') { limpar(); checkout.limpar() }
        // Pix às vezes leva alguns segundos para confirmar
        if (d.status === 'aguardando_pagamento' && tentativa < 5) setTimeout(() => buscar(tentativa + 1), 4000)
      } catch (e) { if (vivo) setErro((e as Error).message) }
    }
    buscar()
    return () => { vivo = false }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (erro) return <div className="mx-auto max-w-md px-5 py-20 text-center"><h1 className="text-2xl font-light">{erro}</h1><Link to="/" className="btn btn-principal mt-8">Voltar para a loja</Link></div>
  if (!p) return <p className="text-center py-20 text-cacau" role="status">Carregando seu pedido…</p>

  const pago = ['pago', 'em_producao', 'enviado', 'entregue'].includes(p.status)
  const recusado = p.status === 'pagamento_recusado' || p.status === 'cancelado'

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <Etapas atual={3} />
      <p className="rotulo">Pedido nº {p.numero}</p>
      <h1 className="text-3xl font-light mt-2" aria-live="polite">
        {pago ? 'Pedido recebido' : recusado ? 'O pagamento não foi concluído' : 'Aguardando o pagamento'}
      </h1>
      {pago && <p className="text-cacau mt-3">Pagamento confirmado. Sua bolsa entra em produção e fica pronta em {DIAS_PRODUCAO} dias úteis. Avisamos você por e-mail a cada etapa.</p>}
      {!pago && !recusado && <p className="text-cacau mt-3">{p.forma_pagamento === 'pix' ? 'Assim que o Pix for confirmado, sua bolsa entra em produção. Isso costuma levar poucos segundos.' : 'Pagou com boleto? A compensação leva até 3 dias úteis. A produção começa depois da confirmação, e avisamos você por e-mail.'}</p>}
      {recusado && <Link to={`/pagamento-nao-concluido?pedido=${id}`} className="btn btn-principal mt-6">Ver o que fazer</Link>}

      <section className="bg-linho p-5 mt-8" aria-label="Resumo">
        <ul className="flex flex-col gap-1">
          {p.itens_pedido.map((i) => <li key={`${i.cor}${i.ferragem}`}>{i.quantidade}× Bolsa MELÔH {i.cor} · ferragem {i.ferragem.toLowerCase()}</li>)}
        </ul>
        <p className="mt-3 text-cacau">{p.frete_servico} · entrega estimada em até {DIAS_PRODUCAO + (p.frete_prazo_dias ?? 0)} dias úteis após o pagamento</p>
        <p className="mt-3 font-medium">Total: {reais(p.total)} · {p.forma_pagamento === 'pix' ? 'Pix' : 'Cartão ou boleto'}</p>
      </section>

      <div className="flex flex-col gap-3 mt-8">
        <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="btn btn-contorno">Dúvidas? Fale no Instagram</a>
        <Link to="/" className="btn btn-principal">Voltar para a loja</Link>
      </div>
    </div>
  )
}
