import { DIAS_PRODUCAO, FRETE_GRATIS_ACIMA, PRECO_BOLSA } from './loja.js'

export interface OpcaoFrete {
  id: number // código do serviço na SuperFrete (1 PAC, 2 SEDEX, 3 Jadlog, 31 Loggi…)
  nome: string
  transportadora: string
  preco: number // centavos, já com frete grátis aplicado
  precoOriginal: number // centavos, valor cobrado pela SuperFrete
  prazoFrete: number // dias úteis de transporte
  prazoTotal: number // produção + transporte
  gratis: boolean
}

export const limparCep = (cep: string) => cep.replace(/\D/g, '')
export const cepValido = (cep: string) => /^\d{8}$/.test(limparCep(cep))
export const formatarCep = (cep: string) => limparCep(cep).replace(/^(\d{5})(\d{3})$/, '$1-$2')

/** Resposta de cada serviço da SuperFrete (POST /api/v0/calculator). */
export interface RespostaServico {
  id: number
  name: string
  price?: number
  delivery_time?: number
  error?: string
  has_error?: boolean
  company?: { name?: string }
}

/**
 * Transforma a resposta da SuperFrete nas opções mostradas no site.
 * Frete grátis acima de R$ 700: vale para a opção mais barata.
 */
export function montarOpcoes(resp: RespostaServico[], quantidade: number): OpcaoFrete[] {
  const validas = resp
    .filter((r) => !r.error && !r.has_error && typeof r.price === 'number' && typeof r.delivery_time === 'number')
    .map((r) => {
      const preco = Math.round((r.price as number) * 100)
      return {
        id: r.id,
        nome: r.name,
        transportadora: r.company?.name ?? '',
        preco,
        precoOriginal: preco,
        prazoFrete: r.delivery_time as number,
        prazoTotal: DIAS_PRODUCAO + (r.delivery_time as number),
        gratis: false,
      }
    })
    .sort((a, b) => a.preco - b.preco)

  if (quantidade * PRECO_BOLSA >= FRETE_GRATIS_ACIMA && validas.length) {
    validas[0] = { ...validas[0], preco: 0, gratis: true }
  }
  return validas
}
