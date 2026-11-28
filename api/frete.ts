import type { VercelRequest, VercelResponse } from '@vercel/node'
import { cepValido } from '../shared/frete.js'
import { cotarFrete, ErroFrete } from './_lib/superfrete.js'

// POST /api/frete  { cep: "06786320", quantidade: 1 }
// Devolve as opções de frete. O valor escolhido é RECALCULADO no servidor
// na hora de criar o pagamento — o navegador não decide o preço.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST' })

  const { cep, quantidade } = (req.body ?? {}) as { cep?: unknown; quantidade?: unknown }
  const qtd = Number(quantidade)
  if (typeof cep !== 'string' || !cepValido(cep)) return res.status(400).json({ erro: 'Digite um CEP com 8 números.' })
  if (!Number.isInteger(qtd) || qtd < 1 || qtd > 10) return res.status(400).json({ erro: 'Quantidade inválida.' })

  try {
    const opcoes = await cotarFrete(cep, qtd)
    return res.status(200).json({ opcoes })
  } catch (e) {
    if (e instanceof ErroFrete) return res.status(e.status).json({ erro: e.message })
    console.error('Erro no frete:', (e as Error).message)
    return res.status(500).json({ erro: 'O cálculo de frete está indisponível agora.' })
  }
}
