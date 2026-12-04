import { supabaseServidor } from './supabase.js'
import { statusDoPedido, type OrderMP } from './mercadopago.js'
import { enviarEmail } from './email.js'
import { emailAguardandoPagamento, emailBolsaEmProducao, type DadosEmail } from './emails-modelos.js'

type Db = ReturnType<typeof supabaseServidor>

/** Marca o e-mail como "em envio" de forma atômica: só um processo consegue. */
export async function reservarEmail(db: Db, pedidoId: string, coluna: 'email_confirmacao_em' | 'email_aguardando_em' | 'email_envio_em') {
  const { data } = await db.from('pedidos').update({ [coluna]: new Date().toISOString() }).eq('id', pedidoId).is(coluna, null).select('id')
  return !!data?.length
}

export async function dadosEmail(db: Db, pedidoId: string, linkBoleto?: string): Promise<(DadosEmail & { email: string }) | null> {
  const { data: p } = await db.from('pedidos')
    .select('id,numero,nome,email,total,forma_pagamento,frete_servico,frete_prazo_dias,itens_pedido(cor,ferragem,quantidade)')
    .eq('id', pedidoId).maybeSingle()
  if (!p?.email || !p.nome) return null
  return { ...p, itens: p.itens_pedido, site: process.env.SITE_URL || 'https://meloh.vercel.app', linkBoleto } as DadosEmail & { email: string }
}

/** Atualiza o pedido a partir da order do Mercado Pago (fonte da verdade). Idempotente. */
export async function sincronizarPedido(order: OrderMP): Promise<{ pedidoId: string; status: string } | null> {
  const pedidoId = order.external_reference
  if (!pedidoId || !/^[0-9a-f-]{36}$/i.test(pedidoId)) return null
  const db = supabaseServidor()
  const { data: atual } = await db.from('pedidos').select('id,status,mp_order_id').eq('id', pedidoId).maybeSingle()
  if (!atual || atual.mp_order_id !== order.id) return null // order que não é deste pedido

  const novo = statusDoPedido(order)
  const pagamento = order.transactions?.payments?.[0] as (NonNullable<NonNullable<OrderMP['transactions']>['payments']>[number] & { payment_method?: { ticket_url?: string } }) | undefined
  // não volta um pedido já pago/enviado para trás (avisos podem chegar fora de ordem)
  const avancados = ['pago', 'em_producao', 'enviado', 'entregue']
  const podeMudar = !(avancados.includes(atual.status) && ['aguardando_pagamento', 'pagamento_recusado', 'cancelado'].includes(novo))
  if (podeMudar && atual.status !== novo) {
    const mudanca: Record<string, unknown> = { status: novo }
    if (novo === 'pago') mudanca.pago_em = new Date().toISOString()
    if (pagamento?.id) mudanca.mp_payment_id = String(pagamento.id)
    await db.from('pedidos').update(mudanca).eq('id', pedidoId)
  }
  await db.from('eventos_pagamento').upsert(
    { pedido_id: pedidoId, mp_payment_id: order.id, status: `${order.status}/${order.status_detail ?? ''}` },
    { onConflict: 'mp_payment_id,status', ignoreDuplicates: true },
  )

  // e-mails (cada um no máximo uma vez por pedido)
  try {
    if (novo === 'pago' && (await reservarEmail(db, pedidoId, 'email_confirmacao_em'))) {
      const d = await dadosEmail(db, pedidoId)
      if (d) { const e = emailBolsaEmProducao(d); await enviarEmail({ para: d.email, ...e, chave: `confirmacao-${pedidoId}` }) }
    } else if (novo === 'aguardando_pagamento' && order.status === 'action_required' && (await reservarEmail(db, pedidoId, 'email_aguardando_em'))) {
      const d = await dadosEmail(db, pedidoId, pagamento?.payment_method?.ticket_url)
      if (d) { const e = emailAguardandoPagamento(d); await enviarEmail({ para: d.email, ...e, chave: `aguardando-${pedidoId}` }) }
    }
  } catch (e) { console.error('E-mail do pedido:', (e as Error).message) }

  return { pedidoId, status: podeMudar ? novo : atual.status }
}
