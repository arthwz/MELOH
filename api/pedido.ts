import type { VercelRequest, VercelResponse } from '@vercel/node'
import { registrarAcesso } from './_lib/registro.js'
import { supabaseServidor } from './_lib/supabase.js'
import { obterOrder } from './_lib/mercadopago.js'
import { sincronizarPedido } from './_lib/pedidos.js'

// GET /api/pedido?id=<uuid> — resumo do pedido para as páginas de retorno.
// Não devolve dados pessoais (nome, CPF, endereço): só número, status e valores.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') return res.status(405).json({ erro: 'Use GET' })
  const id = String(req.query.id ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ erro: 'Pedido inválido.' })

  const db = supabaseServidor()
  const campos = 'id,numero,status,forma_pagamento,subtotal,frete_valor,frete_servico,frete_prazo_dias,valor_sacola,desconto_pix,total,mp_order_id,codigo_rastreio,criado_em,pago_em,enviado_em,entregue_em, itens_pedido(cor,ferragem,quantidade),devolucao_pedida_em,devolucao_tipo'
  await registrarAcesso(req, 'consultar_pedido')
  let { data: pedido } = await db.from('pedidos').select(campos).eq('id', id).maybeSingle()
  if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado.' })

  // ao voltar do Mercado Pago, confere o status direto na fonte (não depende só do aviso)
  if (pedido.mp_order_id && ['aguardando_pagamento', 'pagamento_recusado'].includes(pedido.status)) {
    try {
      const r = await sincronizarPedido(await obterOrder(pedido.mp_order_id))
      if (r) pedido = { ...pedido, status: r.status }
    } catch (e) { console.error('Consultar order:', (e as Error).message) }
  }
  const { mp_order_id: _omitido, ...publico } = pedido
  void _omitido
  return res.status(200).json(publico)
}
