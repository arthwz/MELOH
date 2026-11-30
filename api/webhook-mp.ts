import type { VercelRequest, VercelResponse } from '@vercel/node'
import { assinaturaValida, obterOrder } from './_lib/mercadopago.js'
import { sincronizarPedido } from './_lib/pedidos.js'

// POST /api/webhook-mp — avisos do Mercado Pago (evento "Order").
// Nunca confiamos no conteúdo do aviso: buscamos a order na API do Mercado Pago.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end()
  const body = (req.body ?? {}) as { type?: string; data?: { id?: string } }
  const dataId = String(req.query['data.id'] ?? body.data?.id ?? '')
  const tipo = String(req.query.type ?? body.type ?? '')
  if (tipo !== 'order' || !dataId) return res.status(200).json({ ignorado: true })

  const segredo = process.env.MP_WEBHOOK_SECRET?.trim()
  if (segredo) {
    const ok = assinaturaValida(req.headers['x-signature'] as string | undefined, req.headers['x-request-id'] as string | undefined, dataId, segredo)
    if (!ok) {
      // diagnóstico sem expor o segredo: tamanho do segredo e de onde veio o id
      console.warn('Webhook MP com assinatura inválida, ignorado', JSON.stringify({
        tamanhoSegredo: segredo.length,
        segredoSoHex: /^[0-9a-f]+$/i.test(segredo),
        segredoTemEspaco: /\s/.test(segredo),
        segredoTemAspas: /["']/.test(segredo),
        segredoTemIgual: segredo.includes('='),
        pareceAccessToken: segredo.startsWith('APP_USR') || segredo.startsWith('TEST-'),
        temXSignature: !!req.headers['x-signature'],
        temRequestId: !!req.headers['x-request-id'],
        idQuery: req.query['data.id'] ?? null,
        idBody: body.data?.id ?? null,
        query: Object.keys(req.query),
      }))
      return res.status(401).json({ erro: 'assinatura inválida' })
    }
  } else {
    console.warn('MP_WEBHOOK_SECRET não configurado: aviso aceito sem checar assinatura')
  }

  try {
    const r = await sincronizarPedido(await obterOrder(dataId))
    return res.status(200).json({ ok: true, atualizado: !!r })
  } catch (e) {
    console.error('Webhook MP:', (e as Error).message)
    return res.status(500).json({ erro: 'falha ao processar' }) // o Mercado Pago tenta de novo
  }
}
