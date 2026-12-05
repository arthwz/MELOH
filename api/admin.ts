import type { VercelRequest, VercelResponse } from '@vercel/node'
import { ipDe, registrarAcesso } from './_lib/registro.js'
import { timingSafeEqual } from 'node:crypto'
import { supabaseServidor } from './_lib/supabase.js'
import { dadosEmail, reservarEmail } from './_lib/pedidos.js'
import { enviarEmail } from './_lib/email.js'
import { emailBolsaEnviada } from './_lib/emails-modelos.js'

// Área da loja (Andrea): lista pedidos pagos e marca envio/entrega.
// Acesso por senha (ADMIN_SENHA na Vercel), enviada no cabeçalho Authorization: Bearer <senha>.

function autorizado(req: VercelRequest) {
  const senha = (process.env.ADMIN_SENHA || '').trim()
  let enviada = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  try { enviada = decodeURIComponent(enviada) } catch { /* mantém como veio */ }
  enviada = enviada.trim()
  const a = Buffer.from(enviada), b = Buffer.from(senha)
  if (senha.length < 6 || a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

const CAMPOS = 'id,numero,status,criado_em,pago_em,enviado_em,entregue_em,nome,email,celular,cpf,cep,rua,numero_endereco,complemento,bairro,cidade,uf,frete_servico,frete_prazo_dias,sacola_presente,forma_pagamento,total,codigo_rastreio,email_envio_em,devolucao_pedida_em,devolucao_tipo,devolucao_mensagem,itens_pedido(cor,ferragem,quantidade)'

// Com senha curta, limita tentativas: 5 erros do mesmo IP (ou 30 no total) em 15 min bloqueiam o acesso.
async function bloqueado(req: VercelRequest) {
  const desde = new Date(Date.now() - 15 * 60e3).toISOString()
  const base = () => supabaseServidor().from('registros_acesso').select('em', { count: 'exact', head: true })
    .eq('acao', 'loja_senha_errada').gte('em', desde)
  const [doIp, total] = await Promise.all([base().eq('ip', ipDe(req)), base()])
  return (doIp.count ?? 0) >= 5 || (total.count ?? 0) >= 30
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Robots-Tag', 'noindex')
  if (await bloqueado(req)) return res.status(429).json({ erro: 'Muitas tentativas erradas. Aguarde 15 minutos e tente de novo.' })
  await registrarAcesso(req, autorizado(req) ? `loja_${req.method}` : 'loja_senha_errada')
  if (!autorizado(req)) {
    await new Promise((r) => setTimeout(r, 800)) // atrasa tentativas de adivinhar a senha
    return res.status(401).json({ erro: 'Senha incorreta.' })
  }
  const db = supabaseServidor()

  if (req.method === 'GET') {
    const { data, error } = await db.from('pedidos').select(CAMPOS)
      .in('status', ['pago', 'em_producao', 'enviado', 'entregue'])
      .gte('criado_em', new Date(Date.now() - 90 * 864e5).toISOString())
      .order('numero', { ascending: false }).limit(200)
    if (error) return res.status(500).json({ erro: 'Não foi possível carregar os pedidos.' })
    return res.status(200).json({ pedidos: data })
  }

  if (req.method !== 'POST') return res.status(405).json({ erro: 'Método não permitido.' })
  const { id, acao, codigo } = (req.body ?? {}) as { id?: string; acao?: string; codigo?: string }
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ erro: 'Pedido inválido.' })
  const { data: p } = await db.from('pedidos').select('id,status').eq('id', id).maybeSingle()
  if (!p) return res.status(404).json({ erro: 'Pedido não encontrado.' })
  const agora = new Date().toISOString()

  if (acao === 'producao') {
    if (p.status !== 'pago') return res.status(409).json({ erro: 'Só pedidos pagos podem ir para produção.' })
    await db.from('pedidos').update({ status: 'em_producao' }).eq('id', id)
    return res.status(200).json({ ok: true })
  }

  if (acao === 'enviado') {
    const cod = (codigo || '').toUpperCase().replace(/\s+/g, '')
    if (!/^[A-Z0-9]{8,30}$/.test(cod)) return res.status(400).json({ erro: 'Confira o código de rastreio.' })
    if (!['pago', 'em_producao', 'enviado'].includes(p.status)) return res.status(409).json({ erro: 'Este pedido não pode ser marcado como enviado.' })
    await db.from('pedidos').update({ status: 'enviado', codigo_rastreio: cod, enviado_em: agora }).eq('id', id)
    let emailEnviado = false
    if (await reservarEmail(db, id, 'email_envio_em')) {
      const d = await dadosEmail(db, id)
      if (d) emailEnviado = await enviarEmail({ para: d.email, ...emailBolsaEnviada({ ...d, codigoRastreio: cod }), chave: `envio-${id}` })
      if (!emailEnviado) await db.from('pedidos').update({ email_envio_em: null }).eq('id', id) // permite tentar de novo
    }
    return res.status(200).json({ ok: true, emailEnviado })
  }

  if (acao === 'entregue') {
    if (p.status !== 'enviado') return res.status(409).json({ erro: 'Marque como enviado antes.' })
    await db.from('pedidos').update({ status: 'entregue', entregue_em: agora }).eq('id', id)
    return res.status(200).json({ ok: true })
  }

  return res.status(400).json({ erro: 'Ação inválida.' })
}
