import type { VercelRequest } from '@vercel/node'
import { supabaseServidor } from './supabase.js'

/** Grava data/hora, IP e ação (Marco Civil, art. 15). Sem dados pessoais além do IP; apagado após 6 meses. */
export function ipDe(req: VercelRequest) {
  const xff = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim()
  return (xff || String(req.headers['x-real-ip'] ?? '') || 'desconhecido').slice(0, 64)
}

export async function registrarAcesso(req: VercelRequest, acao: string) {
  try {
    const ip = ipDe(req)
    await supabaseServidor().from('registros_acesso').insert({ ip, acao: acao.slice(0, 40) })
  } catch (e) { console.error('Registro de acesso:', (e as Error).message) }
}
