import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { reais, DIAS_PRODUCAO } from '../../shared/loja'
import Etapas from '../components/Etapas'
import { useSacola } from '../state/sacola'
import { checkout } from '../state/checkout'

interface Resumo {
  numero: number; status: string; forma_pagamento: 'pix' | 'cartao_ou_boleto'; total: number
  frete_servico: string | null; frete_prazo_dias: number | null
  codigo_rastreio: string | null; criado_em: string; pago_em: string | null; enviado_em: string | null; entregue_em: string | null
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
  const data = (s: string | null) => s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''
  const ordem = ['aguardando_pagamento', 'pago', 'em_producao', 'enviado', 'entregue']
  const atual = ordem.indexOf(p.status)
  const etapas = [
    { t: 'Pedido recebido', d: data(p.criado_em) },
    { t: 'Pagamento aprovado', d: data(p.pago_em) },
    { t: 'Em produção', d: `Feita à mão em até ${DIAS_PRODUCAO} dias úteis` },
    { t: 'Enviada', d: p.codigo_rastreio ? `Rastreio: ${p.codigo_rastreio}` : data(p.enviado_em) },
    { t: 'Entregue', d: data(p.entregue_em) },
  ]
  // pago = pagamento aprovado e produção começa junto
  const feitas = atual < 0 ? 0 : p.status === 'pago' ? 3 : atual + 1
  const recusado = p.status === 'pagamento_recusado' || p.status === 'cancelado'

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      {sessionStorage.getItem('meloh:ultimoPedido') === id && <Etapas atual={3} />}
      <p className="rotulo">Pedido nº {p.numero}</p>
      <h1 className="text-3xl font-light mt-2" aria-live="polite">
        {p.status === 'entregue' ? 'Pedido entregue' : p.status === 'enviado' ? 'Sua bolsa está a caminho' : pago ? 'Sua bolsa está em produção' : recusado ? 'O pagamento não foi concluído' : 'Aguardando o pagamento'}
      </h1>
      {pago && <p className="text-cacau mt-3">Pagamento confirmado. Sua bolsa entra em produção e fica pronta em {DIAS_PRODUCAO} dias úteis. Avisamos você por e-mail a cada etapa.</p>}
      {!pago && !recusado && <p className="text-cacau mt-3">{p.forma_pagamento === 'pix' ? 'Assim que o Pix for confirmado, sua bolsa entra em produção. Isso costuma levar poucos segundos.' : 'Pagou com boleto? A compensação leva até 3 dias úteis. A produção começa depois da confirmação, e avisamos você por e-mail.'}</p>}
      {recusado && <Link to={`/pagamento-nao-concluido?pedido=${id}`} className="btn btn-principal mt-6">Ver o que fazer</Link>}

      {!recusado && (
        <ol className="mt-8 border-l border-areia ml-2" aria-label="Andamento do pedido">
          {etapas.map((e, i) => (
            <li key={e.t} className="relative pl-6 pb-5 last:pb-0" aria-current={i === feitas - 1 ? 'step' : undefined}>
              <span className={`absolute -left-[7px] top-1 size-3 rounded-full border ${i < feitas ? 'bg-grafite border-grafite' : 'bg-cru border-areia'}`} aria-hidden="true" />
              <p className={i < feitas ? 'font-medium' : 'text-cacau'}>{e.t}{i < feitas ? '' : <span className="sr-only"> (pendente)</span>}</p>
              {i < feitas && e.d && <p className="text-xs text-cacau">{e.d}</p>}
            </li>
          ))}
        </ol>
      )}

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
