import { createClient } from '@supabase/supabase-js'

// Cliente do servidor (service role): ignora o RLS. Usar SOMENTE dentro de /api.
// Nunca importe este arquivo em src/ — a chave não pode ir para o navegador.
export function supabaseServidor() {
  const url = process.env.SUPABASE_URL
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !chave) throw new Error('SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY precisam estar configuradas')
  return createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } })
}
