import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { PARCELAS_SEM_JUROS, type FormaPagamento } from '../../shared/loja.js'

const API = 'https://api.mercadopago.com'
const token = () => {
  const t = process.env.MP_ACCESS_TOKEN?.trim()
  if (!t) throw new Error('MP_ACCESS_TOKEN não configurado')
  return t
}
const reaisStr = (centavos: number) => (centavos / 100).toFixed(2)

export interface ItemMP { titulo: string; quantidade: number; precoUnitario: number /* centavos */ }

export interface OrderMP {
  id: string
  status: string
  status_detail?: string
  external_reference?: string
  total_amount?: string
  checkout_url?: string
  transactions?: { payments?: { id?: string; status?: string; status_detail?: string; payment_method?: { id?: string; type?: string } }[] }
}

/**
 * Cria a order do Checkout Pro (Orders API) e devolve o checkout_url.
 * Pix: só Pix (o desconto de 10% já está no valor). Cartão ou boleto: Pix fica de fora,
 * cartão em até 3x sem juros. Débito não é aceito.
 */
export async function criarOrder(opts: {
  pedidoId: string
  numero: number
  itens: ItemMP[]
  total: number // centavos — precisa bater com a soma dos itens
  pagamento: FormaPagamento
  pagador: { email: string; nome: string; cpf: string; celular: string; cep: string; rua: string; numero: string; bairro: string; cidade: string }
  site: string
}): Promise<OrderMP> {
  const [primeiro, ...resto] = opts.pagador.nome.split(/\s+/)
  const soma = opts.itens.reduce((s, i) => s + i.precoUnitario * i.quantidade, 0)
  if (soma !== opts.total) throw new Error(`Soma dos itens (${soma}) diferente do total (${opts.total})`)

  const pagamento = opts.pagamento === 'pix'
    ? { not_allowed_types: ['credit_card', 'debit_card', 'ticket', 'atm', 'account_money'] }
    : {
        not_allowed_types: ['bank_transfer', 'debit_card', 'atm', 'account_money'],
        max_installments: PARCELAS_SEM_JUROS,
        installments: { interest_free: { type: 'range', values: [2, PARCELAS_SEM_JUROS] } },
      }

  const corpo = {
    type: 'online',
    processing_mode: 'manual',
    total_amount: reaisStr(opts.total),
    external_reference: opts.pedidoId,
    description: `Pedido MELÔH nº ${opts.numero}`,
    payer: {
      email: opts.pagador.email,
      first_name: primeiro,
      last_name: resto.join(' '),
      identification: { type: 'CPF', number: opts.pagador.cpf },
      phone: { area_code: opts.pagador.celular.slice(0, 2), number: opts.pagador.celular.slice(2) },
      address: {
        zip_code: opts.pagador.cep, street_name: opts.pagador.rua, street_number: opts.pagador.numero,
        neighborhood: opts.pagador.bairro, city: opts.pagador.cidade,
      },
    },
    items: opts.itens.map((i, n) => ({
      external_code: `ITEM-${n + 1}`,
      title: i.titulo.slice(0, 250),
      quantity: i.quantidade,
      unit_price: reaisStr(i.precoUnitario),
    })),
    config: {
      statement_descriptor: 'MELOH',
      online: {
        success_url: `${opts.site}/pedido/${opts.pedidoId}`,
        pending_url: `${opts.site}/pedido/${opts.pedidoId}`,
        failure_url: `${opts.site}/pagamento-nao-concluido?pedido=${opts.pedidoId}`,
        auto_return: 'approved',
      },
      payment_method: pagamento,
    },
  }

  const r = await fetch(`${API}/v1/orders`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': randomUUID() },
    body: JSON.stringify(corpo),
  })
  const dados = await r.json().catch(() => ({}))
  if (!r.ok) {
    console.error('Mercado Pago criar order', r.status, JSON.stringify(dados).slice(0, 800))
    throw new Error('Mercado Pago recusou a criação do pagamento')
  }
  return dados as OrderMP
}

export async function obterOrder(id: string): Promise<OrderMP> {
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(id)) throw new Error('id de order inválido')
  const r = await fetch(`${API}/v1/orders/${id}`, { headers: { Authorization: `Bearer ${token()}` } })
  if (!r.ok) throw new Error(`Mercado Pago obter order ${r.status}`)
  return (await r.json()) as OrderMP
}

export type StatusPedido = 'aguardando_pagamento' | 'pago' | 'pagamento_recusado' | 'cancelado' | 'devolvido'

/** Traduz o status da order do Mercado Pago para o status do pedido da MELÔH. */
export function statusDoPedido(o: Pick<OrderMP, 'status' | 'status_detail'>): StatusPedido {
  const d = o.status_detail ?? ''
  switch (o.status) {
    case 'processed':
      return d === 'refunded' ? 'devolvido' : 'pago' // accredited ou partially_refunded
    case 'refunded':
    case 'charged_back':
      return 'devolvido'
    case 'failed':
      return 'pagamento_recusado'
    case 'canceled':
    case 'expired':
      return 'cancelado'
    default:
      return 'aguardando_pagamento' // created, processing, action_required (Pix/boleto aguardando)
  }
}

/**
 * Valida a assinatura x-signature do webhook (HMAC-SHA256 do "manifest").
 * Manifest: id:<data.id>;request-id:<x-request-id>;ts:<ts>;
 * O id alfanumérico vai em minúsculas; testamos também como veio, por garantia.
 */
export function assinaturaValida(xSignature: string | undefined, xRequestId: string | undefined, dataId: string, segredo: string): boolean {
  if (!xSignature) return false
  const partes = Object.fromEntries(xSignature.split(',').map((p) => p.trim().split('=') as [string, string]))
  const ts = partes.ts, v1 = partes.v1
  if (!ts || !v1) return false
  const candidatos = [...new Set([dataId.toLowerCase(), dataId])]
  return candidatos.some((id) => {
    let manifest = `id:${id};`
    if (xRequestId) manifest += `request-id:${xRequestId};`
    manifest += `ts:${ts};`
    const h = createHmac('sha256', segredo).update(manifest).digest('hex')
    return h.length === v1.length && timingSafeEqual(Buffer.from(h), Buffer.from(v1))
  })
}
