import { CORES, FERRAGENS, type FormaPagamento, type ItemSacola } from './loja.js'
import { cepValido, limparCep } from './frete.js'

export interface DadosEntrega {
  email: string
  nome: string
  celular: string
  cpf: string
  cep: string
  rua: string
  numero: string
  complemento: string
  bairro: string
  cidade: string
  uf: string
}

/** O que o navegador envia para criar o pedido. Nenhum valor em dinheiro vem daqui. */
export interface PedidoEntrada {
  itens: ItemSacola[]
  entrega: DadosEntrega
  freteId: number
  sacolaPresente: boolean
  pagamento: FormaPagamento
  /** Código do link de compra de teste (validado no servidor). */
  codigoTeste?: string
}

export const soDigitos = (s: string) => s.replace(/\D/g, '')

export function cpfValido(cpf: string): boolean {
  const c = soDigitos(cpf)
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false
  const dv = (n: number) => {
    let s = 0
    for (let i = 0; i < n; i++) s += Number(c[i]) * (n + 1 - i)
    const r = (s * 10) % 11
    return r === 10 ? 0 : r
  }
  return dv(9) === Number(c[9]) && dv(10) === Number(c[10])
}

export const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())
export const celularValido = (c: string) => /^\d{10,11}$/.test(soDigitos(c))
export const UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO']

export const formatarCpf = (v: string) => soDigitos(v).slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2')
export const formatarCelular = (v: string) => {
  const d = soDigitos(v).slice(0, 11)
  return d.length <= 10 ? d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '') : d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3')
}

/** Mensagens por campo; objeto vazio = tudo certo. Usado no site e no servidor. */
export function validarEntrega(e: Partial<DadosEntrega>): Partial<Record<keyof DadosEntrega, string>> {
  const erros: Partial<Record<keyof DadosEntrega, string>> = {}
  const t = (s?: string) => (s ?? '').trim()
  if (!emailValido(t(e.email))) erros.email = 'Digite um e-mail válido, como nome@email.com.'
  if (t(e.nome).split(/\s+/).length < 2) erros.nome = 'Digite nome e sobrenome.'
  if (!celularValido(t(e.celular))) erros.celular = 'Digite o celular com DDD.'
  if (!cpfValido(t(e.cpf))) erros.cpf = 'Confira o CPF: ele tem 11 números.'
  if (!cepValido(t(e.cep))) erros.cep = 'Digite um CEP com 8 números.'
  if (t(e.rua).length < 2) erros.rua = 'Digite a rua.'
  if (!t(e.numero)) erros.numero = 'Digite o número (ou "s/n").'
  if (!t(e.bairro)) erros.bairro = 'Digite o bairro.'
  if (t(e.cidade).length < 2) erros.cidade = 'Digite a cidade.'
  if (!UFS.includes(t(e.uf).toUpperCase())) erros.uf = 'Escolha o estado.'
  for (const k of Object.keys(e) as (keyof DadosEntrega)[]) if ((e[k] ?? '').length > 120) erros[k] = 'Texto muito longo.'
  return erros
}

/** Validação completa do pedido vindo do navegador (servidor). */
export function validarPedido(p: unknown): { ok: true; pedido: PedidoEntrada } | { ok: false; erro: string } {
  const x = p as Partial<PedidoEntrada> | null
  if (!x || typeof x !== 'object') return { ok: false, erro: 'Pedido inválido.' }
  if (!Array.isArray(x.itens) || !x.itens.length || x.itens.length > 10) return { ok: false, erro: 'Sacola vazia ou inválida.' }
  for (const i of x.itens) {
    if (!CORES.includes(i?.cor) || !FERRAGENS.includes(i?.ferragem) || !Number.isInteger(i?.quantidade) || i.quantidade < 1 || i.quantidade > 10)
      return { ok: false, erro: 'Item da sacola inválido.' }
  }
  const total = x.itens.reduce((s, i) => s + i.quantidade, 0)
  if (total > 10) return { ok: false, erro: 'Máximo de 10 bolsas por pedido.' }
  if (!x.entrega || Object.keys(validarEntrega(x.entrega)).length) return { ok: false, erro: 'Confira os dados de entrega.' }
  if (!Number.isInteger(x.freteId)) return { ok: false, erro: 'Escolha o frete.' }
  if (x.pagamento !== 'pix' && x.pagamento !== 'cartao_ou_boleto') return { ok: false, erro: 'Escolha a forma de pagamento.' }
  const e = x.entrega
  return {
    ok: true,
    pedido: {
      itens: x.itens.map((i) => ({ cor: i.cor, ferragem: i.ferragem, quantidade: i.quantidade })),
      freteId: x.freteId as number,
      sacolaPresente: x.sacolaPresente === true,
      pagamento: x.pagamento,
      codigoTeste: typeof (x as { codigoTeste?: unknown }).codigoTeste === 'string' ? (x as { codigoTeste: string }).codigoTeste.slice(0, 100) : undefined,
      entrega: {
        email: e.email.trim().toLowerCase(), nome: e.nome.trim(), celular: soDigitos(e.celular), cpf: soDigitos(e.cpf),
        cep: limparCep(e.cep), rua: e.rua.trim(), numero: e.numero.trim(), complemento: (e.complemento ?? '').trim(),
        bairro: e.bairro.trim(), cidade: e.cidade.trim(), uf: e.uf.trim().toUpperCase(),
      },
    },
  }
}
