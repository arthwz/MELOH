import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { cpfValido, validarEntrega, validarPedido } from '../shared/checkout.js'
import { calcularTotais } from '../shared/loja.js'
import { assinaturaValida, criarOrder, statusDoPedido } from '../api/_lib/mercadopago.js'

const entrega = { email: 'cliente@teste.com', nome: 'Maria Souza', celular: '(11) 98888-7777', cpf: '529.982.247-25', cep: '01153-000', rua: 'Rua A', numero: '10', complemento: '', bairro: 'Centro', cidade: 'São Paulo', uf: 'SP' }

test('CPF: dígitos verificadores', () => {
  assert.ok(cpfValido('529.982.247-25'))
  assert.ok(!cpfValido('529.982.247-24'))
  assert.ok(!cpfValido('111.111.111-11'))
})

test('validação de entrega e pedido', () => {
  assert.deepEqual(validarEntrega(entrega), {})
  assert.ok(validarEntrega({ ...entrega, nome: 'Maria' }).nome)
  const v = validarPedido({ itens: [{ cor: 'Azul', ferragem: 'Ônix', quantidade: 1 }], entrega, freteId: 1, sacolaPresente: true, pagamento: 'pix', total: 1 })
  assert.ok(v.ok)
  if (v.ok) { assert.equal(v.pedido.entrega.cpf, '52998224725'); assert.equal((v.pedido as unknown as { total?: number }).total, undefined) }
  assert.equal(validarPedido({ itens: [{ cor: 'Rosa', ferragem: 'Ônix', quantidade: 1 }], entrega, freteId: 1, pagamento: 'pix' }).ok, false)
})

test('totais: Pix com desconto só na bolsa, sacola e frete', () => {
  const t = calcularTotais([{ cor: 'Azul', ferragem: 'Ônix', quantidade: 1 }], { frete: 3890, sacolaPresente: true, pagamento: 'pix' })
  assert.equal(t.total, 49900 - 4990 + 3890 + 1290)
})

test('order do Mercado Pago: Pix só Pix, cartão 3x sem juros, soma confere', async () => {
  process.env.MP_ACCESS_TOKEN = 'TEST-token'
  const corpos: Record<string, unknown>[] = []
  globalThis.fetch = (async (_u: string, init: RequestInit) => {
    corpos.push(JSON.parse(init.body as string))
    assert.ok((init.headers as Record<string, string>)['X-Idempotency-Key'])
    return new Response(JSON.stringify({ id: 'ORDTST1', status: 'created', checkout_url: 'https://mp/x' }), { status: 201 })
  }) as typeof fetch
  const base = { pedidoId: '11111111-1111-1111-1111-111111111111', numero: 1001, site: 'https://meloh.vercel.app',
    pagador: { email: 'a@b.com', nome: 'Maria Souza', cpf: '52998224725', celular: '11988887777', cep: '01153000', rua: 'R', numero: '1', bairro: 'B', cidade: 'C' } }
  await criarOrder({ ...base, pagamento: 'pix', itens: [{ titulo: 'Bolsa', quantidade: 1, precoUnitario: 44910 }, { titulo: 'Frete', quantidade: 1, precoUnitario: 3890 }], total: 48800 })
  const pix = corpos[0] as { total_amount: string; config: { payment_method: { not_allowed_types: string[] }; online: { success_url: string } } }
  assert.equal(pix.total_amount, '488.00')
  assert.ok(pix.config.payment_method.not_allowed_types.includes('credit_card'))
  assert.ok(!pix.config.payment_method.not_allowed_types.includes('bank_transfer'))
  assert.match(pix.config.online.success_url, /\/pedido\/1111/)
  await criarOrder({ ...base, pagamento: 'cartao_ou_boleto', itens: [{ titulo: 'Bolsa', quantidade: 1, precoUnitario: 49900 }], total: 49900 })
  const cartao = corpos[1] as { config: { payment_method: { not_allowed_types: string[]; max_installments: number } } }
  assert.ok(cartao.config.payment_method.not_allowed_types.includes('bank_transfer'))
  assert.equal(cartao.config.payment_method.max_installments, 3)
  await assert.rejects(criarOrder({ ...base, pagamento: 'pix', itens: [{ titulo: 'Bolsa', quantidade: 1, precoUnitario: 100 }], total: 999 }), /Soma/)
})

test('status do pedido a partir da order', () => {
  assert.equal(statusDoPedido({ status: 'processed', status_detail: 'accredited' }), 'pago')
  assert.equal(statusDoPedido({ status: 'action_required', status_detail: 'waiting_payment' }), 'aguardando_pagamento')
  assert.equal(statusDoPedido({ status: 'failed', status_detail: 'rejected_by_issuer' }), 'pagamento_recusado')
  assert.equal(statusDoPedido({ status: 'canceled', status_detail: 'canceled' }), 'cancelado')
  assert.equal(statusDoPedido({ status: 'refunded', status_detail: 'refunded' }), 'devolvido')
})

test('assinatura do webhook', () => {
  const segredo = 'segredo-teste', ts = '1742505638683', req = 'req-1', id = 'ORD01JQ4S4KY8'
  const v1 = createHmac('sha256', segredo).update(`id:${id.toLowerCase()};request-id:${req};ts:${ts};`).digest('hex')
  assert.ok(assinaturaValida(`ts=${ts},v1=${v1}`, req, id, segredo))
  assert.ok(!assinaturaValida(`ts=${ts},v1=${v1}`, req, id, 'outro'))
  assert.ok(!assinaturaValida(undefined, req, id, segredo))
})
