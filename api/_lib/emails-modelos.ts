import { DIAS_PRODUCAO, reais } from '../../shared/loja.js'

export interface DadosEmail {
  id: string
  numero: number
  nome: string
  total: number
  forma_pagamento: 'pix' | 'cartao_ou_boleto'
  frete_servico: string | null
  frete_prazo_dias: number | null
  itens: { cor: string; ferragem: string; quantidade: number }[]
  site: string
  linkBoleto?: string
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const primeiroNome = (n: string) => esc(n.split(/\s+/)[0] || '')
const itensHtml = (d: DadosEmail) => d.itens.map((i) => `${i.quantidade}× Bolsa MELÔH ${esc(i.cor)} · ferragem ${esc(i.ferragem.toLowerCase())}`).join('<br>')
const itensTexto = (d: DadosEmail) => d.itens.map((i) => `- ${i.quantidade}x Bolsa MELÔH ${i.cor} · ferragem ${i.ferragem.toLowerCase()}`).join('\n')

function layout(titulo: string, corpo: string, d: DadosEmail, botao?: { texto: string; url: string }) {
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#FBF8F3;font-family:Montserrat,Arial,sans-serif;color:#1A1A1A">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF8F3"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="font-size:26px;font-weight:200;letter-spacing:4px;text-align:center;padding-bottom:28px">MELÔH</td></tr>
<tr><td style="background:#FFFFFF;padding:32px 28px">
<p style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#77604A;margin:0 0 8px">Pedido nº ${d.numero}</p>
<h1 style="font-size:26px;font-weight:300;margin:0 0 16px">${titulo}</h1>
${corpo}
<table role="presentation" width="100%" style="background:#F7F3EE;margin-top:20px"><tr><td style="padding:16px;font-size:14px;line-height:22px">
${itensHtml(d)}<br><span style="color:#6E655B">${esc(d.frete_servico ?? '')}</span><br><strong>Total: ${reais(d.total)}</strong>
</td></tr></table>
${botao ? `<p style="text-align:center;margin:28px 0 8px"><a href="${botao.url}" style="background:#1A1A1A;color:#FBF8F3;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:12px;letter-spacing:2px;text-transform:uppercase;display:inline-block">${botao.texto}</a></p>` : ''}
</td></tr>
<tr><td style="font-size:12px;color:#6E655B;text-align:center;padding:24px 8px;line-height:18px">
Dúvidas? Responda este e-mail ou fale no direct do Instagram @usemeloh.<br>
Uma bolsa de cada vez.<br>Andrea Oliveira dos Santos · CNPJ 64.985.465/0001-21
</td></tr></table></td></tr></table></body></html>`
}

export function emailBolsaEmProducao(d: DadosEmail) {
  const prazo = DIAS_PRODUCAO + (d.frete_prazo_dias ?? 0)
  return {
    assunto: `Bolsa em produção · pedido nº ${d.numero}`,
    html: layout('Bolsa em produção', `<p style="font-size:15px;line-height:24px">Oi, ${primeiroNome(d.nome)}! Recebemos o seu pagamento e a sua bolsa já entrou em produção. Ela é feita à mão e fica pronta em ${DIAS_PRODUCAO} dias úteis.</p>
<p style="font-size:15px;line-height:24px">A entrega estimada é de até ${prazo} dias úteis. Quando a bolsa for postada, mandamos outro e-mail com o código de rastreio.</p>`, d, { texto: 'Acompanhar pedido', url: `${d.site}/pedido/${d.id}` }),
    texto: `Oi, ${d.nome.split(/\s+/)[0]}! Recebemos o seu pagamento e a sua bolsa já entrou em produção (pronta em ${DIAS_PRODUCAO} dias úteis). Entrega estimada: até ${prazo} dias úteis.\n\n${itensTexto(d)}\nTotal: ${reais(d.total)}\n\nAcompanhe: ${d.site}/pedido/${d.id}\n\nMELÔH · Uma bolsa de cada vez.`,
  }
}

export function emailAguardandoPagamento(d: DadosEmail) {
  const botao = d.linkBoleto ? { texto: 'Ver o boleto', url: d.linkBoleto } : { texto: 'Ver o pedido', url: `${d.site}/pedido/${d.id}` }
  return {
    assunto: `Aguardando pagamento · pedido nº ${d.numero}`,
    html: layout('Aguardando o pagamento', `<p style="font-size:15px;line-height:24px">Oi, ${primeiroNome(d.nome)}! Seu pedido foi registrado. Assim que o pagamento for confirmado, a sua bolsa entra em produção.</p>
<p style="font-size:15px;line-height:24px">O boleto compensa em até 3 dias úteis. Avisamos você por e-mail quando confirmar.</p>`, d, botao),
    texto: `Oi, ${d.nome.split(/\s+/)[0]}! Seu pedido nº ${d.numero} foi registrado e aguarda o pagamento. O boleto compensa em até 3 dias úteis.\n\n${itensTexto(d)}\nTotal: ${reais(d.total)}\n\n${botao.url}\n\nMELÔH · Uma bolsa de cada vez.`,
  }
}

export function emailBolsaEnviada(d: DadosEmail & { codigoRastreio: string }) {
  const codigo = esc(d.codigoRastreio)
  const prazo = d.frete_prazo_dias ?? 0
  const rastreio = 'https://rastreamento.correios.com.br/app/index.php'
  return {
    assunto: `Sua bolsa foi enviada · pedido nº ${d.numero}`,
    html: layout('Sua bolsa foi enviada', `<p style="font-size:15px;line-height:24px">Oi, ${primeiroNome(d.nome)}! A sua MELÔH ficou pronta e já está a caminho${d.frete_servico ? ` pelo ${esc(d.frete_servico)}` : ''}.</p>
<p style="font-size:15px;line-height:24px">Código de rastreio:</p>
<p style="font-size:20px;letter-spacing:2px;font-weight:500;background:#F7F3EE;padding:12px 16px;margin:0 0 12px;text-align:center">${codigo}</p>
<p style="font-size:14px;line-height:22px;color:#6E655B">${prazo ? `O prazo de entrega da transportadora é de até ${prazo} dias úteis. ` : ''}Para rastrear, copie o código e cole no <a href="${rastreio}" style="color:#77604A">site dos Correios</a>. A atualização pode levar até 24 horas para aparecer.</p>`, d, { texto: 'Acompanhar pedido', url: `${d.site}/pedido/${d.id}` }),
    texto: `Oi, ${d.nome.split(/\s+/)[0]}! A sua MELÔH foi enviada${d.frete_servico ? ` pelo ${d.frete_servico}` : ''}.\n\nCódigo de rastreio: ${d.codigoRastreio}\nRastreie em: ${rastreio}\n${prazo ? `Prazo da transportadora: até ${prazo} dias úteis.\n` : ''}\n${itensTexto(d)}\n\nAcompanhe: ${d.site}/pedido/${d.id}\n\nMELÔH · Uma bolsa de cada vez.`,
  }
}

export function emailDevolucaoRecebida(d: DadosEmail & { tipo: 'arrependimento' | 'troca' }) {
  const arrep = d.tipo === 'arrependimento'
  const titulo = arrep ? 'Recebemos o seu pedido de devolução' : 'Recebemos o seu pedido de troca'
  const corpo = arrep
    ? `<p style="font-size:15px;line-height:24px">Oi, ${primeiroNome(d.nome)}! Recebemos o seu pedido para desistir da compra. Em até 5 dias (normalmente no mesmo dia) mandamos o código para você postar a bolsa nos Correios, sem custo.</p>
<p style="font-size:15px;line-height:24px">Assim que a bolsa chegar, devolvemos o valor total pago, incluindo o frete, pela mesma forma de pagamento.</p>`
    : `<p style="font-size:15px;line-height:24px">Oi, ${primeiroNome(d.nome)}! Recebemos o seu pedido de troca. Em até 5 dias (normalmente no mesmo dia) falamos com você para combinar a nova cor e mandar o código de postagem.</p>`
  return {
    assunto: `${arrep ? 'Devolução' : 'Troca'} solicitada · pedido nº ${d.numero}`,
    html: layout(titulo, corpo, d, { texto: 'Ver o pedido', url: `${d.site}/pedido/${d.id}` }),
    texto: `Oi, ${d.nome.split(/\s+/)[0]}! ${arrep ? 'Recebemos o seu pedido para desistir da compra. Em até 5 dias mandamos o código para postar a bolsa, sem custo. Devolvemos o valor total pago, incluindo o frete, pela mesma forma de pagamento.' : 'Recebemos o seu pedido de troca. Em até 5 dias falamos com você para combinar a nova cor e o envio.'}\n\nPedido nº ${d.numero}\n${d.site}/pedido/${d.id}\n\nMELÔH · Uma bolsa de cada vez.`,
  }
}

export function emailDevolucaoParaLoja(d: DadosEmail & { tipo: 'arrependimento' | 'troca'; mensagem: string; email: string; celular?: string | null }) {
  const t = d.tipo === 'arrependimento' ? 'DESISTÊNCIA (arrependimento, 7 dias)' : 'TROCA de cor'
  return {
    assunto: `[Loja] ${d.tipo === 'arrependimento' ? 'Desistência' : 'Troca'} pedida · pedido nº ${d.numero}`,
    html: layout(`Pedido de ${d.tipo === 'arrependimento' ? 'desistência' : 'troca'}`, `<p style="font-size:15px;line-height:24px"><strong>${t}</strong><br>${esc(d.nome)} · ${esc(d.email)}${d.celular ? ` · ${esc(d.celular)}` : ''}</p>
${d.mensagem ? `<p style="font-size:14px;line-height:22px;background:#F7F3EE;padding:12px">${esc(d.mensagem)}</p>` : ''}
<p style="font-size:13px;line-height:20px;color:#6E655B">Responda em até 5 dias. Na desistência, a devolução do valor é total (bolsa e frete) e o frete de volta é por conta da loja.</p>`, d, { texto: 'Abrir a área da loja', url: `${d.site}/loja` }),
    texto: `${t}\nPedido nº ${d.numero}\n${d.nome} · ${d.email}${d.celular ? ` · ${d.celular}` : ''}\n${d.mensagem ? `\nMensagem: ${d.mensagem}\n` : ''}\nResponda em até 5 dias. ${d.site}/loja`,
  }
}
