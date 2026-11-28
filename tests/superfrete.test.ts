import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cotarFrete } from '../api/_lib/superfrete.js'

test('envia token, User-Agent, CEPs, seguro e caixa para a SuperFrete', async () => {
  process.env.SUPERFRETE_TOKEN = 'token-de-teste'
  let pedido: { url: string; init: RequestInit } | undefined
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    pedido = { url, init }
    return new Response(JSON.stringify([{ id: 1, name: 'PAC', price: 20, delivery_time: 5, company: { name: 'Correios' } }]), { status: 200 })
  }) as typeof fetch

  const opcoes = await cotarFrete('01153-000', 2)
  assert.equal(pedido!.url, 'https://sandbox.superfrete.com/api/v0/calculator')
  const h = pedido!.init.headers as Record<string, string>
  assert.equal(h.Authorization, 'Bearer token-de-teste')
  assert.match(h['User-Agent'], /usemeloh@gmail\.com/)
  const corpo = JSON.parse(pedido!.init.body as string)
  assert.equal(corpo.from.postal_code, '06786320')
  assert.equal(corpo.to.postal_code, '01153000')
  assert.equal(corpo.options.insurance_value, 998)
  assert.equal(corpo.products[0].quantity, 2)
  assert.equal(opcoes[0].gratis, true) // 2 bolsas = R$ 998 → frete grátis
})

test('CEP sem resultado vira mensagem amigável', async () => {
  globalThis.fetch = (async () => new Response('{}', { status: 400 })) as typeof fetch
  await assert.rejects(cotarFrete('99999999', 1), /Não encontramos frete/)
})
