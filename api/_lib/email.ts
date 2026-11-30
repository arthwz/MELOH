// Envio de e-mails pelo Resend (https://resend.com). Sem RESEND_API_KEY, só registra no log.
export async function enviarEmail(m: { para: string; assunto: string; html: string; texto: string; chave: string }): Promise<boolean> {
  const chaveApi = process.env.RESEND_API_KEY?.trim()
  if (!chaveApi) {
    console.warn(`E-mail não enviado (RESEND_API_KEY ausente): ${m.assunto}`)
    return false
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${chaveApi}`, 'Content-Type': 'application/json', 'Idempotency-Key': m.chave },
    body: JSON.stringify({
      from: process.env.EMAIL_REMETENTE || 'MELÔH <onboarding@resend.dev>',
      to: [m.para],
      reply_to: 'usemeloh@gmail.com',
      subject: m.assunto,
      html: m.html,
      text: m.texto,
    }),
  })
  if (!r.ok) {
    console.error('Resend', r.status, (await r.text()).slice(0, 300))
    return false
  }
  return true
}
