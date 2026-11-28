import type { VercelRequest, VercelResponse } from '@vercel/node'

// Rota de teste: confirma que as funções do servidor estão no ar (GET /api/saude).
// As rotas de frete (SuperFrete) e pagamento (Mercado Pago) entram nas etapas 3 e 4.
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.status(200).json({ ok: true })
}
