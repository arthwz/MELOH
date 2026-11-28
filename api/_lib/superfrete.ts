import { EMBALAGEM, PRECO_BOLSA } from '../../shared/loja.js'
import { limparCep, montarOpcoes, type OpcaoFrete, type RespostaServico } from '../../shared/frete.js'

export class ErroFrete extends Error {
  constructor(message: string, public status = 502) { super(message) }
}

/** Cota o frete na SuperFrete. Roda só no servidor (usa o token). */
export async function cotarFrete(cepDestino: string, quantidade: number): Promise<OpcaoFrete[]> {
  // aceita o token colado com espaços, quebra de linha ou com "Bearer " na frente
  const token = process.env.SUPERFRETE_TOKEN?.trim().replace(/^Bearer\s+/i, '')
  const base = process.env.SUPERFRETE_API_URL || 'https://sandbox.superfrete.com'
  const origem = limparCep(process.env.SUPERFRETE_CEP_ORIGEM || '06786320')
  const servicos = process.env.SUPERFRETE_SERVICOS || '1,2'
  if (!token) throw new Error('SUPERFRETE_TOKEN não configurado')

  const corpo = {
    from: { postal_code: origem },
    to: { postal_code: limparCep(cepDestino) },
    services: servicos,
    options: {
      // seguro com o valor das bolsas: em caso de extravio, a MELÔH devolve o valor
      insurance_value: (PRECO_BOLSA * quantidade) / 100,
      use_insurance_value: true,
      own_hand: false,
      receipt: false,
    },
    products: [{ quantity: quantidade, height: EMBALAGEM.altura, width: EMBALAGEM.largura, length: EMBALAGEM.comprimento, weight: EMBALAGEM.pesoKg }],
  }

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 8000)
  let r: Response
  try {
    r = await fetch(`${base}/api/v0/calculator`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'User-Agent': 'MELOH Loja (usemeloh@gmail.com)',
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(corpo),
      signal: ctrl.signal,
    })
  } catch {
    throw new ErroFrete('Não conseguimos falar com a transportadora agora. Tente de novo em instantes.', 504)
  } finally {
    clearTimeout(timer)
  }

  if (r.status === 400) throw new ErroFrete('Não encontramos frete para este CEP. Confira o número.', 400)
  if (r.status === 401) {
    console.error(`SuperFrete 401: token inválido ou de outro ambiente (URL atual: ${base}). Token de sandbox só funciona no sandbox, e o de produção só em produção.`)
    throw new ErroFrete('O cálculo de frete está indisponível agora. Tente de novo em instantes.')
  }
  if (!r.ok) {
    console.error('SuperFrete respondeu', r.status) // sem dados da cliente no log
    throw new ErroFrete('O cálculo de frete está indisponível agora. Tente de novo em instantes.')
  }

  const dados = (await r.json()) as RespostaServico[]
  const opcoes = montarOpcoes(Array.isArray(dados) ? dados : [], quantidade)
  if (!opcoes.length) throw new ErroFrete('Não encontramos frete para este CEP. Confira o número.', 400)
  return opcoes
}
