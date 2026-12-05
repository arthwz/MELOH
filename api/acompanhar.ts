import type { VercelRequest, VercelResponse } from '@vercel/node'
import { registrarAcesso } from './_lib/registro.js'
import { supabaseServidor } from './_lib/supabase.js'
import { emailValido } from '../shared/checkout.js'

// POST /api/acompanhar { numero, email } → { id } do pedido, se os dois baterem.
// A resposta de erro é sempre a mesma, para não revelar se um número existe.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST' })
  await registrarAcesso(req, 'acompanhar_pedido')
  const { numero, email } = (req.body ?? {}) as { numero?: unknown; email?: unknown }
  const n = Number(String(numero ?? '').replace(/\D/g, ''))
  const e = String(email ?? '').trim().toLowerCase()
  const naoAchou = () => res.status(404).json({ erro: 'Não encontramos um pedido com esse número e e-mail. Confira os dados do e-mail de confirmação.' })
  if (!Number.isInteger(n) || n < 1 || !emailValido(e)) return naoAchou()

  const { data } = await supabaseServidor().from('pedidos').select('id,email').eq('numero', n).maybeSingle()
  if (!data?.email || data.email.toLowerCase() !== e) return naoAchou()
  return res.status(200).json({ id: data.id })
}
