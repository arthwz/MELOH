import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { calcularTotaisTeste, calcularTotais, PRECO_SACOLA, PARCELAS_SEM_JUROS, DIAS_PRODUCAO, reais, type FormaPagamento } from '../../shared/loja'
import { formatarCep } from '../../shared/frete'
import Etapas from '../components/Etapas'
import ResumoRecolhido from '../components/ResumoRecolhido'
import Secao from '../components/Secao'
import CabecalhoPagina from '../components/CabecalhoPagina'
import { useSacola } from '../state/sacola'
import { checkout } from '../state/checkout'

const Linha = ({ k, v, forte }: { k: string; v: string; forte?: boolean }) => (
  <div className={`flex justify-between gap-4 ${forte ? 'border-t border-fio pt-3' : ''}`}>
    <dt className={forte ? 'text-[15px] font-medium' : 'text-[13px] text-cacau'}>{k}</dt>
    <dd className={forte ? 'text-[16px] font-medium' : 'text-[13px]'}>{v}</dd>
  </div>
)

export default function CheckoutRevisao() {
  const nav = useNavigate()
  const { itens, quantidade } = useSacola()
  const entrega = checkout.entrega()
  const frete = checkout.frete()
  const [sacolaPresente, setSacolaPresente] = useState(false)
  const [pagamento, setPagamento] = useState<FormaPagamento>('pix')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => { document.title = 'Revisão e pagamento — MELÔH' }, [])
  useEffect(() => {
    if (!itens.length) nav('/sacola', { replace: true })
    else if (!entrega || !frete || frete.quantidade !== quantidade) nav('/checkout/entrega', { replace: true })
  }, [itens.length, entrega, frete, quantidade, nav])
  if (!entrega || !frete) return null

  const codigoTeste = (() => { try { return sessionStorage.getItem('meloh:codigoTeste') || undefined } catch { return undefined } })()
  const pix = codigoTeste ? calcularTotaisTeste('pix') : calcularTotais(itens, { frete: frete.preco, sacolaPresente, pagamento: 'pix' })
  const cartao = codigoTeste ? calcularTotaisTeste('cartao_ou_boleto') : calcularTotais(itens, { frete: frete.preco, sacolaPresente, pagamento: 'cartao_ou_boleto' })
  const t = pagamento === 'pix' ? pix : cartao

  async function pagar() {
    setErro(''); setEnviando(true)
    try {
      const r = await fetch('/api/pedidos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itens, entrega, freteId: frete!.id, sacolaPresente, pagamento, codigoTeste }) })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d.checkoutUrl) throw new Error(d.erro || 'Não foi possível iniciar o pagamento.')
      sessionStorage.setItem('meloh:ultimoPedido', d.pedidoId)
      window.location.assign(d.checkoutUrl)
    } catch (e) { setErro((e as Error).message); setEnviando(false) }
  }

  const opcao = (v: FormaPagamento, titulo: string, texto: string, valor: number) => {
    const ativo = pagamento === v
    return (
      <label className={`flex items-start gap-3 p-4 rounded-[2px] border cursor-pointer ${ativo ? 'bg-linho border-[1.5px] border-grafite' : 'bg-cru border-areia'}`}>
        <input type="radio" name="pagamento" checked={ativo} onChange={() => setPagamento(v)} className="accent-[var(--c-grafite)] size-5 shrink-0" />
        <span className="flex-1 flex flex-col gap-[3px]"><span className="text-[14px] font-medium">{titulo}</span><span className="text-[12px] leading-[18px] text-cacau">{texto}</span></span>
        <span className="text-[13px] font-medium whitespace-nowrap">{reais(valor)}</span>
      </label>
    )
  }

  return (
    <div>
      <CabecalhoPagina titulo="Finalizar pedido" voltarPara="/checkout/entrega" />
      <div className="mx-auto max-w-[1440px] md:px-16 md:pt-14">
        <h1 className="sr-only md:not-sr-only md:block md:text-[40px] md:leading-[48px] font-extralight tracking-[-.01em] md:mb-6">Finalizar pedido</h1>
        <div className="md:max-w-[808px]"><Etapas atual={2} /></div>
        {codigoTeste && (
          <p role="status" className="mx-5 md:mx-0 mt-4 md:max-w-[808px] bg-argila rounded-[2px] px-4 py-3 text-[13px] font-medium">
            Compra de teste: 1 bolsa por R$ 15,00 (Pix R$ 13,50), sem frete. É uma cobrança real, para estornar depois.
          </p>
        )}
      </div>
      <div className="mx-auto max-w-[1440px] md:px-16 md:pt-8 md:pb-24 md:flex md:gap-16 md:items-start">
        <div className="px-5 pt-4 pb-2 md:hidden"><ResumoRecolhido itens={itens} /></div>

        <div className="md:flex-1">
          <section className="px-5 md:px-0 pt-4 pb-2 md:pt-0 md:pb-6 md:border-b md:border-fio flex justify-between items-start gap-4" aria-label="Entrega">
            <div className="flex flex-col gap-0.5">
              <p className="text-[12px] font-medium uppercase tracking-[.12em] text-taupe">Entregar em</p>
              <p className="text-[13px] text-cacau">{entrega.rua}, {entrega.numero}{entrega.complemento ? ` · ${entrega.complemento}` : ''} · {entrega.cidade}/{entrega.uf}</p>
              <p className="text-[12px] text-cacau">CEP {formatarCep(entrega.cep)} · {frete.nome} · até {frete.prazoTotal} dias úteis</p>
            </div>
            <Link to="/checkout/entrega" className="text-[12px] text-taupe underline underline-offset-2 min-h-11 md:min-h-0 flex items-start">Editar</Link>
          </section>

          <Secao titulo="Embalagem" descricao="Toda bolsa vai em saquinho de veludo e caixa, com a TAG da marca.">
            <label className="flex items-start gap-3.5 p-4 rounded-[2px] border border-areia bg-cru cursor-pointer">
              <input type="checkbox" checked={sacolaPresente} onChange={(e) => setSacolaPresente(e.target.checked)} className="accent-[var(--c-grafite)] size-[22px] shrink-0" />
              <span className="flex-1 flex flex-col gap-[3px]"><span className="text-[14px] font-medium">Adicionar sacola</span><span className="text-[12px] leading-[18px] text-cacau">Para quem vai entregar a bolsa de presente.</span></span>
              <span className="text-[13px] font-medium whitespace-nowrap">+ {reais(PRECO_SACOLA)}</span>
            </label>
          </Secao>

          <Secao id="pagamento" titulo="Forma de pagamento" className="md:border-b-0">
            <fieldset className="flex flex-col gap-3">
              <legend className="sr-only">Forma de pagamento</legend>
              {opcao('pix', 'Pix', '10% de desconto na bolsa. Aprovado na hora.', pix.total)}
              {opcao('cartao_ou_boleto', 'Cartão de crédito ou boleto', `Crédito em até ${PARCELAS_SEM_JUROS}x de ${reais(cartao.parcela)} sem juros, sobre o total com frete. No boleto, a produção começa quando ele é compensado, em até 3 dias úteis.`, cartao.total)}
            </fieldset>
            <p className="flex gap-2.5 pt-1 text-[12px] leading-[18px] text-cacau">
              <svg className="shrink-0 mt-px" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="1.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              Você paga na página do Mercado Pago, que já abre com a forma escolhida. A MELÔH não tem acesso aos dados do pagamento.
            </p>
          </Secao>
        </div>

        <aside className="md:w-[440px] md:shrink-0 md:bg-linho md:rounded-[2px] md:p-3 md:sticky md:top-6" aria-label="Resumo do pedido">
          <div className="hidden md:block"><ResumoRecolhido itens={itens} /></div>
          <div className="px-5 py-6 flex flex-col gap-3 border-b border-fio">
            <h2 className="text-[12px] font-medium uppercase tracking-[.16em] text-taupe">Resumo</h2>
            <dl className="flex flex-col gap-3">
              <Linha k={`Subtotal (${quantidade} ${quantidade === 1 ? 'item' : 'itens'})`} v={reais(t.subtotal)} />
              <Linha k={`Frete (${frete.nome})`} v={t.frete ? reais(t.frete) : 'Grátis'} />
              {sacolaPresente && <Linha k="Sacola" v={reais(t.sacola)} />}
              {t.descontoPix > 0 && <Linha k="Desconto no Pix (10% na bolsa)" v={`− ${reais(t.descontoPix)}`} />}
              <Linha k="Total" v={reais(t.total)} forte />
            </dl>
            <p className="text-[12px] leading-4 text-cacau">Prazo total: {DIAS_PRODUCAO} dias úteis de produção mais o prazo do frete.</p>
          </div>
          <div className="px-5 pt-4 pb-7 md:pb-6 flex flex-col gap-3">
            {erro && <p role="alert" className="text-[13px] text-erro">{erro}</p>}
            <button className="btn btn-principal w-full" onClick={pagar} disabled={enviando}>{enviando ? 'Abrindo o Mercado Pago…' : 'Pagar no Mercado Pago'}</button>
            <p className="text-[12px] leading-4 text-cacau text-center">Você vai para a página do Mercado Pago e volta para cá depois de pagar. Ao continuar, você aceita os <Link to="/termos" className="underline underline-offset-2">termos de compra</Link>, a <Link to="/privacidade" className="underline underline-offset-2">política de privacidade</Link> e a de <Link to="/trocas" className="underline underline-offset-2">trocas e devoluções</Link>.</p>
          </div>
        </aside>
      </div>
    </div>
  )
}
