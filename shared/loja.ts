// Regras da loja MELÔH — usadas pelo site e pelas funções do servidor (/api).
// Todos os valores em centavos para evitar erro de arredondamento.

export const CORES = ['Azul', 'Preta', 'Off-white', 'Verde', 'Cappuccino'] as const
export type Cor = (typeof CORES)[number]

export const FERRAGENS = ['Dourada', 'Ônix'] as const
export type Ferragem = (typeof FERRAGENS)[number]

export const PRECO_BOLSA = 49900 // R$ 499,00
export const PRECO_SACOLA = 1290 // sacola de presente, R$ 12,90
export const DESCONTO_PIX = 0.1 // 10% só no valor da bolsa
export const FRETE_GRATIS_ACIMA = 70000 // R$ 700,00
export const PARCELAS_SEM_JUROS = 3 // sobre o total com frete
export const DIAS_PRODUCAO = 3 // dias úteis

export const MEDIDAS = { largura: 25, altura: 18, profundidade: 5 } // cm

// Caixa de envio de UMA bolsa (bolsa + saquinho de veludo + TAG + caixa).
// [A CONFIRMAR] medidas e peso reais da caixa — valores provisórios.
// Caixa real (9,5 × 19 × 34 cm). Peso: 940 g com a bolsa (caixa vazia: 125 g).
export const EMBALAGEM = { altura: 9.5, largura: 19, comprimento: 34, pesoKg: 0.94 }

export interface ItemSacola {
  cor: Cor
  ferragem: Ferragem
  quantidade: number
}

export type FormaPagamento = 'pix' | 'cartao_ou_boleto'

export interface Totais {
  subtotal: number
  sacola: number
  frete: number
  descontoPix: number
  total: number
  parcela: number
}

export function calcularTotais(
  itens: ItemSacola[],
  opts: { frete: number; sacolaPresente: boolean; pagamento: FormaPagamento },
): Totais {
  const qtd = itens.reduce((s, i) => s + i.quantidade, 0)
  const subtotal = qtd * PRECO_BOLSA
  const sacola = opts.sacolaPresente ? PRECO_SACOLA : 0
  const frete = subtotal >= FRETE_GRATIS_ACIMA ? 0 : opts.frete
  const descontoPix = opts.pagamento === 'pix' ? Math.round(subtotal * DESCONTO_PIX) : 0
  const total = subtotal + sacola + frete - descontoPix
  return { subtotal, sacola, frete, descontoPix, total, parcela: Math.floor(total / PARCELAS_SEM_JUROS) } // parcela exibida; o Mercado Pago calcula as reais
}

/** Compra de teste (link escondido com código): 1 item a R$ 15, sem frete nem sacola. */
export const PRECO_TESTE = 1500
export function calcularTotaisTeste(pagamento: FormaPagamento): Totais {
  const subtotal = PRECO_TESTE
  const descontoPix = pagamento === 'pix' ? Math.round(subtotal * DESCONTO_PIX) : 0
  const total = subtotal - descontoPix
  return { subtotal, sacola: 0, frete: 0, descontoPix, total, parcela: Math.floor(total / PARCELAS_SEM_JUROS) }
}

export const reais = (centavos: number) =>
  (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const slugCor = (c: Cor) => c.toLowerCase().replace(/\s+/g, '-')
export const corDoSlug = (s?: string) => CORES.find((c) => slugCor(c) === s)
