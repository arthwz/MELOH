import PedirDevolucao from '../components/PedirDevolucao'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { reais, DIAS_PRODUCAO } from '../../shared/loja'
import Etapas from '../components/Etapas'
import CabecalhoPagina from '../components/CabecalhoPagina'
import { useSacola } from '../state/sacola'
import { checkout } from '../state/checkout'

interface Resumo {
  numero: number; status: string; forma_pagamento: 'pix' | 'cartao_ou_boleto'; total: number
  frete_servico: string | null; frete_prazo_dias: number | null
  codigo_rastreio: string | null; devolucao_pedida_em?: string | null; devolucao_tipo?: string | null; criado_em: string; pago_em: string | null; enviado_em: string | null; entregue_em: string | null
  itens_pedido: { cor: string; ferragem: string; quantidade: number }[]
}

/** Soma dias úteis (seg–sex). Feriados não entram: por isso a data é "estimada". */
function somarDiasUteis(inicio: Date, dias: number) {
  const d = new Date(inicio)
  let n = 0
  while (n < dias) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n++ }
  return d
}
const dataCurta = (s: string | null) => s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''

export default function PedidoRecebido() {
  const { id } = useParams()
  const { limpar } = useSacola()
  const [p, setP] = useState<Resumo | null>(null)
  const [erro, setErro] = useState('')
  const veioDoCheckout = sessionStorage.getItem('meloh:ultimoPedido') === id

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
        if (veioDoCheckout && d.status !== 'cancelado' && d.status !== 'pagamento_recusado') { limpar(); checkout.limpar() }
        if (d.status === 'aguardando_pagamento' && tentativa < 5) setTimeout(() => buscar(tentativa + 1), 4000)
      } catch (e) { if (vivo) setErro((e as Error).message) }
    }
    buscar()
    return () => { vivo = false }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (erro) return <div className="mx-auto max-w-md px-6 py-20 text-center"><h1 className="text-[28px] font-light">{erro}</h1><Link to="/acompanhar" className="btn btn-contorno mt-8">Buscar pelo número</Link></div>
  if (!p) return <p className="text-center py-20 text-cacau" role="status">Carregando seu pedido…</p>

  const pago = ['pago', 'em_producao', 'enviado', 'entregue'].includes(p.status)
  const recusado = p.status === 'pagamento_recusado' || p.status === 'cancelado'
  const ordem = ['aguardando_pagamento', 'pago', 'em_producao', 'enviado', 'entregue']
  const feitas = recusado ? 0 : p.status === 'pago' ? 2 : Math.max(0, ordem.indexOf(p.status))
  const titulo = p.status === 'entregue' ? 'Pedido entregue' : p.status === 'enviado' ? 'Sua bolsa está a caminho' : pago ? 'Pedido recebido' : recusado ? 'O pagamento não foi concluído' : 'Aguardando o pagamento'
  const estimada = p.pago_em ? somarDiasUteis(new Date(p.pago_em), DIAS_PRODUCAO + (p.frete_prazo_dias ?? 0)).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }) : null

  const etapas = [
    { t: 'Pagamento confirmado', d: pago ? dataCurta(p.pago_em) : 'Avisamos você por e-mail.' },
    { t: 'Feita à mão', d: `${DIAS_PRODUCAO} dias úteis de produção, com a Andrea.` },
    { t: 'Envio', d: p.codigo_rastreio ? `Código de rastreio: ${p.codigo_rastreio}` : 'O prazo do frete é o do seu CEP.' },
    { t: 'Entrega', d: p.entregue_em ? dataCurta(p.entregue_em) : 'Você recebe em casa, com TAG, saquinho de veludo e caixa.' },
  ]

  return (
    <div>
      <CabecalhoPagina titulo="Pedido" voltarPara="/" />
      {veioDoCheckout && <div className="mx-auto max-w-[1440px] md:px-16 md:pt-10"><div className="md:max-w-[560px]"><Etapas atual={3} /></div></div>}
      <div className="mx-auto max-w-[1440px] md:px-16 md:pt-10 md:pb-24 md:grid md:grid-cols-2 md:gap-16 md:items-start">
        {/* Confirmação */}
        <section className="px-5 md:px-0 py-8 md:py-0 flex flex-col gap-3 border-b border-fio md:border-0">
          <span className={`size-12 rounded-full grid place-items-center ${pago ? 'bg-grafite text-cru' : 'border border-areia text-cacau'}`} aria-hidden="true">
            {pago ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : '…'}
          </span>
          <h1 className="text-[30px] leading-[38px] md:text-[44px] md:leading-[52px] font-light tracking-[-.01em]" aria-live="polite">{titulo}</h1>
          <p className="text-[13px] text-cacau">Pedido nº {p.numero}</p>
          {pago && <p className="text-[14px] leading-[22px]">Pagamento aprovado. A Andrea já pode começar a sua bolsa.</p>}
          {!pago && !recusado && (
            <div className="bg-linho rounded-[2px] p-4 flex flex-col gap-1 mt-1">
              <p className="text-[13px] font-medium">{p.forma_pagamento === 'pix' ? 'Pagou com Pix?' : 'Pagou com boleto?'}</p>
              <p className="text-[12px] leading-[18px] text-cacau">{p.forma_pagamento === 'pix' ? 'A confirmação costuma levar poucos segundos. Esta página atualiza sozinha.' : 'A produção começa quando o boleto for compensado, em até 3 dias úteis. Avisamos você por e-mail.'}</p>
            </div>
          )}
          {recusado && <Link to={`/pagamento-nao-concluido?pedido=${id}`} className="btn btn-principal mt-2">Ver o que fazer</Link>}
          <div className="bg-linho rounded-[2px] p-4 mt-3 text-[13px] flex flex-col gap-1">
            {p.itens_pedido.map((i) => <p key={`${i.cor}${i.ferragem}`}>{i.quantidade}× Bolsa MELÔH {i.cor} · ferragem {i.ferragem.toLowerCase()}</p>)}
            <p className="text-cacau">{p.frete_servico}</p>
            <p className="font-medium mt-1">Total: {reais(p.total)} · {p.forma_pagamento === 'pix' ? 'Pix' : 'Cartão ou boleto'}</p>
          </div>
        </section>

        <div className="flex flex-col">
          {!recusado && (
            <section className="px-5 md:px-0 py-6 flex flex-col gap-4 border-b border-fio">
              <h2 className="text-[12px] font-medium uppercase tracking-[.16em] text-taupe">{pago ? 'O que acontece agora' : 'Como funciona'}</h2>
              <ol className="flex flex-col gap-4">
                {etapas.map((e, i) => {
                  const feita = i < feitas
                  return (
                    <li key={e.t} className="flex gap-3.5" aria-current={i === feitas - 1 ? 'step' : undefined}>
                      <span className={`size-7 shrink-0 rounded-full grid place-items-center text-[12px] font-medium ${feita ? 'bg-grafite text-cru' : 'border border-areia text-cacau'}`} aria-hidden="true">{i + 1}</span>
                      <span className="flex flex-col gap-0.5">
                        <span className={`text-[14px] font-medium ${feita ? '' : 'text-cacau'}`}>{e.t}{feita ? <span className="sr-only"> (concluído)</span> : null}</span>
                        <span className="text-[12px] leading-[18px] text-cacau">{e.d}</span>
                      </span>
                    </li>
                  )
                })}
              </ol>
              <div className="bg-argila rounded-[2px] p-4 flex flex-col gap-1">
                <p className="text-[12px] font-medium uppercase tracking-[.12em] text-taupe">Entrega estimada</p>
                <p className="text-[18px] font-light first-letter:uppercase">{estimada ?? 'Depois da confirmação do pagamento'}</p>
                <p className="text-[12px] leading-[18px] text-cacau">{DIAS_PRODUCAO} dias úteis de produção mais o prazo do frete, contados a partir do pagamento.</p>
              </div>
            </section>
          )}

          <section className="px-5 md:px-0 py-6 flex flex-col gap-2 border-b border-fio">
            <h2 className="text-[15px] font-medium">Quer acompanhar o pedido?</h2>
            <p className="text-[13px] leading-5 text-cacau">Guarde o número <strong className="font-medium text-grafite">{p.numero}</strong>. Com ele e o seu e-mail, você vê o andamento a qualquer momento em <Link to="/acompanhar" className="underline underline-offset-2">Acompanhar pedido</Link>.</p>
          </section>

          {pago && <PedirDevolucao id={id!} jaPedido={!!p.devolucao_pedida_em} tipoPedido={p.devolucao_tipo} />}

          <section className="px-5 md:px-0 py-6 flex flex-col gap-3 border-b border-fio">
            <h2 className="text-[15px] font-medium">Dúvidas sobre o pedido?</h2>
            <p className="text-[13px] leading-5 text-cacau">Chame a MELÔH no direct do Instagram @usemeloh.</p>
            <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="btn btn-contorno w-full">Falar no Instagram</a>
          </section>

          <div className="px-5 md:px-0 pt-5 pb-8 flex flex-col items-center gap-4">
            <Link to="/trocas" className="text-[12px] font-medium text-taupe underline underline-offset-2">Ler trocas e devoluções</Link>
            <Link to="/" className="btn btn-principal w-full">Voltar para a loja</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
