import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emailAguardandoPagamento, emailBolsaEmProducao } from '../api/_lib/emails-modelos.js'

const d = { id: 'abc', numero: 1002, nome: 'Maria <b>Souza</b>', total: 51816, forma_pagamento: 'cartao_ou_boleto' as const,
  frete_servico: 'SEDEX', frete_prazo_dias: 2, itens: [{ cor: 'Azul', ferragem: 'Ônix', quantidade: 1 }], site: 'https://meloh.vercel.app' }

test('e-mail Bolsa em produção', () => {
  const e = emailBolsaEmProducao(d)
  assert.match(e.assunto, /Bolsa em produção · pedido nº 1002/)
  assert.match(e.html, /R\$\s?518,16/)
  assert.match(e.html, /até 5 dias úteis/)
  assert.ok(!e.html.includes('<b>'), 'nome é escapado')
  assert.match(e.texto, /meloh\.vercel\.app\/pedido\/abc/)
})

test('e-mail Aguardando pagamento com boleto', () => {
  const e = emailAguardandoPagamento({ ...d, linkBoleto: 'https://mp/boleto' })
  assert.match(e.html, /Ver o boleto/)
  assert.match(e.html, /https:\/\/mp\/boleto/)
})
