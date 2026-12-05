import type { VercelRequest, VercelResponse } from '@vercel/node'
import { registrarAcesso } from './_lib/registro.js'
import { timingSafeEqual } from 'node:crypto'
import { calcularTotais, calcularTotaisTeste, PRECO_BOLSA, PRECO_SACOLA, PRECO_TESTE, DESCONTO_PIX } from '../shared/loja.js'
import { validarPedido } from '../shared/checkout.js'
import { cotarFrete, ErroFrete } from './_lib/superfrete.js'
import { criarOrder, type ItemMP } from './_lib/mercadopago.js'
import { supabaseServidor } from './_lib/supabase.js'

// POST /api/pedidos — cria o pedido e devolve o link de pagamento do Mercado Pago.
// O navegador manda só o que a cliente escolheu; todos os valores são calculados aqui.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST' })

  await registrarAcesso(req, 'criar_pedido')
  const v = validarPedido(req.body)
  if (!v.ok) return res.status(400).json({ erro: v.erro })
  const p = v.pedido
  // Compra de teste: só com o código certo (TESTE_PAGAMENTO_CODIGO). 1 item a R$ 15, sem frete nem sacola.
  const codigo = process.env.TESTE_PAGAMENTO_CODIGO || ''
  const teste = !!codigo && !!p.codigoTeste && p.codigoTeste.length === codigo.length && timingSafeEqual(Buffer.from(p.codigoTeste), Buffer.from(codigo))
  if (p.codigoTeste && !teste) return res.status(403).json({ erro: 'Link de teste inválido.' })
  if (teste) { p.itens = [{ ...p.itens[0], quantidade: 1 }]; p.sacolaPresente = false }
  const qtd = p.itens.reduce((s, i) => s + i.quantidade, 0)

  // 1. frete recalculado na SuperFrete
  let frete
  try {
    frete = (await cotarFrete(p.entrega.cep, qtd)).find((o) => o.id === p.freteId)
  } catch (e) {
    return res.status(e instanceof ErroFrete ? e.status : 502).json({ erro: (e as Error).message })
  }
  if (!frete) return res.status(409).json({ erro: 'O frete escolhido mudou. Volte e escolha o frete de novo.' })

  // 2. valores
  const t = teste ? calcularTotaisTeste(p.pagamento) : calcularTotais(p.itens, { frete: frete.preco, sacolaPresente: p.sacolaPresente, pagamento: p.pagamento })
  const base = teste ? PRECO_TESTE : PRECO_BOLSA
  const precoUnit = p.pagamento === 'pix' ? base - Math.round(base * DESCONTO_PIX) : base
  const itensMP: ItemMP[] = p.itens.map((i) => ({ titulo: `${teste ? 'TESTE · ' : ''}Bolsa MELÔH ${i.cor} · ferragem ${i.ferragem.toLowerCase()}`, quantidade: i.quantidade, precoUnitario: precoUnit }))
  if (t.frete > 0) itensMP.push({ titulo: `Frete ${frete.nome}`, quantidade: 1, precoUnitario: t.frete })
  if (p.sacolaPresente) itensMP.push({ titulo: 'Sacola de presente', quantidade: 1, precoUnitario: PRECO_SACOLA })

  // 3. salva o pedido
  const db = supabaseServidor()
  const e = p.entrega
  const { data: pedido, error } = await db.from('pedidos').insert({
    email: e.email, nome: e.nome, celular: e.celular, cpf: e.cpf, cep: e.cep, rua: e.rua, numero_endereco: e.numero,
    complemento: e.complemento || null, bairro: e.bairro, cidade: e.cidade, uf: e.uf,
    frete_servico: teste ? `TESTE (${frete.nome}, não cobrado)` : frete.nome, frete_prazo_dias: frete.prazoFrete, frete_valor: t.frete,
    forma_pagamento: p.pagamento, sacola_presente: p.sacolaPresente,
    subtotal: t.subtotal, valor_sacola: t.sacola, desconto_pix: t.descontoPix, total: t.total,
  }).select('id, numero').single()
  if (error || !pedido) {
    console.error('Supabase inserir pedido:', error?.message)
    return res.status(500).json({ erro: 'Não conseguimos registrar o pedido. Tente de novo.' })
  }
  const { error: erroItens } = await db.from('itens_pedido').insert(
    p.itens.map((i) => ({ pedido_id: pedido.id, cor: i.cor, ferragem: i.ferragem, quantidade: i.quantidade, preco_unitario: base })),
  )
  if (erroItens) console.error('Supabase inserir itens:', erroItens.message)

  // 4. cria o pagamento
  try {
    const site = process.env.SITE_URL || `https://${req.headers.host}`
    const order = await criarOrder({
      pedidoId: pedido.id, numero: pedido.numero, itens: itensMP, total: t.total, pagamento: p.pagamento, site,
      pagador: { email: e.email, nome: e.nome, cpf: e.cpf, celular: e.celular, cep: e.cep, rua: e.rua, numero: e.numero, bairro: e.bairro, cidade: e.cidade },
    })
    if (!order.checkout_url) throw new Error('order sem checkout_url')
    await db.from('pedidos').update({ mp_order_id: order.id }).eq('id', pedido.id)
    return res.status(201).json({ pedidoId: pedido.id, numero: pedido.numero, checkoutUrl: order.checkout_url })
  } catch (err) {
    console.error('Criar pagamento:', (err as Error).message)
    await db.from('pedidos').update({ status: 'cancelado' }).eq('id', pedido.id)
    return res.status(502).json({ erro: 'O Mercado Pago não respondeu agora. Tente de novo em instantes.' })
  }
}
