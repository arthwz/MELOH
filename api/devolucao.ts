import type { VercelRequest, VercelResponse } from '@vercel/node'
import { registrarAcesso } from './_lib/registro.js'
import { supabaseServidor } from './_lib/supabase.js'
import { dadosEmail } from './_lib/pedidos.js'
import { enviarEmail } from './_lib/email.js'
import { emailDevolucaoParaLoja, emailDevolucaoRecebida } from './_lib/emails-modelos.js'

// POST /api/devolucao — a cliente pede desistência (art. 49 do CDC) ou troca pela página do pedido,
// o mesmo meio usado na compra (Decreto 7.962/2013, art. 5º). Avisa a loja e confirma para a cliente.
const LOJA = process.env.EMAIL_LOJA || 'usemeloh@gmail.com'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST' })
  await registrarAcesso(req, 'pedir_devolucao')
  const { id, tipo, mensagem } = (req.body ?? {}) as { id?: string; tipo?: string; mensagem?: string }
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ erro: 'Pedido inválido.' })
  if (tipo !== 'arrependimento' && tipo !== 'troca') return res.status(400).json({ erro: 'Escolha devolução ou troca.' })
  const msg = typeof mensagem === 'string' ? mensagem.trim().slice(0, 1000) : ''

  const db = supabaseServidor()
  const { data: p } = await db.from('pedidos').select('id,status,devolucao_pedida_em,celular,dados_apagados_em').eq('id', id).maybeSingle()
  if (!p) return res.status(404).json({ erro: 'Pedido não encontrado.' })
  if (!['pago', 'em_producao', 'enviado', 'entregue'].includes(p.status) || p.dados_apagados_em)
    return res.status(409).json({ erro: 'Este pedido não pode mais ser devolvido pelo site. Fale com a gente pelo e-mail usemeloh@gmail.com.' })
  if (p.devolucao_pedida_em) return res.status(200).json({ ok: true, jaPedido: true })

  const agora = new Date().toISOString()
  const { data: marcou } = await db.from('pedidos')
    .update({ devolucao_pedida_em: agora, devolucao_tipo: tipo, devolucao_mensagem: msg || null })
    .eq('id', id).is('devolucao_pedida_em', null).select('id')
  if (!marcou?.length) return res.status(200).json({ ok: true, jaPedido: true })

  try {
    const d = await dadosEmail(db, id)
    if (d) {
      await enviarEmail({ para: LOJA, ...emailDevolucaoParaLoja({ ...d, tipo, mensagem: msg, celular: p.celular }), chave: `devolucao-loja-${id}` })
      await enviarEmail({ para: d.email, ...emailDevolucaoRecebida({ ...d, tipo }), chave: `devolucao-cliente-${id}` })
    }
  } catch (e) { console.error('E-mail de devolução:', (e as Error).message) }
  return res.status(200).json({ ok: true })
}
