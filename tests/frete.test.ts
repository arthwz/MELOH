import { test } from 'node:test'
import assert from 'node:assert/strict'
import { montarOpcoes, cepValido, formatarCep } from '../shared/frete.js'

const resposta = [
  { id: 1, name: 'PAC', price: 22.5, delivery_time: 6, company: { name: 'Correios' }, has_error: false },
  { id: 2, name: 'SEDEX', price: 38.9, delivery_time: 2, company: { name: 'Correios' }, has_error: false },
  { id: 31, name: 'LOGGI Econômico', error: "Insured value exceeds the carrier's limit" },
]

test('converte para centavos, ordena e soma 3 dias de produção', () => {
  const o = montarOpcoes(resposta, 1)
  assert.equal(o.length, 2)
  assert.deepEqual(o.map((x) => [x.nome, x.preco, x.prazoTotal]), [['PAC', 2250, 9], ['SEDEX', 3890, 5]])
})

test('frete grátis na opção mais barata a partir de R$ 700 (2 bolsas)', () => {
  const o = montarOpcoes(resposta, 2)
  assert.equal(o[0].preco, 0); assert.equal(o[0].gratis, true); assert.equal(o[0].precoOriginal, 2250)
  assert.equal(o[1].preco, 3890)
})

test('CEP', () => {
  assert.ok(cepValido('06786-320')); assert.ok(!cepValido('0678632'))
  assert.equal(formatarCep('06786320'), '06786-320')
})
