import { supabaseServidor } from './supabase.js'
import { statusDoPedido, type OrderMP } from './mercadopago.js'

/** Atualiza o pedido a partir da order do Mercado Pago (fonte da verdade). Idempotente. */
export async function sincronizarPedido(order: OrderMP): Promise<{ pedidoId: string; status: string } | null> {
  const pedidoId = order.external_reference
  if (!pedidoId || !/^[0-9a-f-]{36}$/i.test(pedidoId)) return null
  const db = supabaseServidor()
  const { data: atual } = await db.from('pedidos').select('id,status,mp_order_id,total').eq('id', pedidoId).maybeSingle()
  if (!atual || atual.mp_order_id !== order.id) return null // order que não é deste pedido

  const novo = statusDoPedido(order)
  const pagamento = order.transactions?.payments?.[0]
  // não volta um pedido já pago/enviado para trás (avisos podem chegar fora de ordem)
  const avancados = ['pago', 'em_producao', 'enviado', 'entregue']
  const podeMudar = !(avancados.includes(atual.status) && (novo === 'aguardando_pagamento' || novo === 'pagamento_recusado' || novo === 'cancelado'))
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
  return { pedidoId, status: podeMudar ? novo : atual.status }
}
