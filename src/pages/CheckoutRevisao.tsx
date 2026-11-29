import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { calcularTotais, PRECO_SACOLA, PARCELAS_SEM_JUROS, reais, type FormaPagamento } from '../../shared/loja'
import { formatarCep } from '../../shared/frete'
import Etapas from '../components/Etapas'
import { useSacola } from '../state/sacola'
import { checkout } from '../state/checkout'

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

  const pix = calcularTotais(itens, { frete: frete.preco, sacolaPresente, pagamento: 'pix' })
  const cartao = calcularTotais(itens, { frete: frete.preco, sacolaPresente, pagamento: 'cartao_ou_boleto' })
  const t = pagamento === 'pix' ? pix : cartao

  async function pagar() {
    setErro(''); setEnviando(true)
    try {
      const r = await fetch('/api/pedidos', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itens, entrega, freteId: frete!.id, sacolaPresente, pagamento }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d.checkoutUrl) throw new Error(d.erro || 'Não foi possível iniciar o pagamento.')
      sessionStorage.setItem('meloh:ultimoPedido', d.pedidoId)
      window.location.assign(d.checkoutUrl)
    } catch (e) {
      setErro((e as Error).message); setEnviando(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <Etapas atual={2} />
      <h1 className="text-3xl font-light">Revisão e pagamento</h1>

      <section className="mt-8 bg-linho p-5 flex justify-between gap-4" aria-label="Entrega">
        <div>
          <p className="rotulo">Entregar em</p>
          <p className="mt-2">{entrega.rua}, {entrega.numero}{entrega.complemento ? ` · ${entrega.complemento}` : ''}</p>
          <p className="text-cacau">{entrega.bairro} · {entrega.cidade}/{entrega.uf} · CEP {formatarCep(entrega.cep)}</p>
          <p className="text-cacau mt-2">{frete.nome} · chega em até {frete.prazoTotal} dias úteis</p>
        </div>
        <Link to="/checkout/entrega" className="link min-h-11">Editar</Link>
      </section>

      <fieldset className="mt-8">
        <legend className="rotulo mb-3">Embalagem</legend>
        <p className="text-cacau mb-3">Toda bolsa vai em caixa com saquinho de veludo e TAG.</p>
        <label className="flex items-center gap-3 p-4 border border-areia cursor-pointer min-h-11">
          <input type="checkbox" checked={sacolaPresente} onChange={(e) => setSacolaPresente(e.target.checked)} className="accent-grafite size-4" />
          <span className="flex-1">Adicionar sacola de presente</span><span>+ {reais(PRECO_SACOLA)}</span>
        </label>
      </fieldset>

      <fieldset className="mt-8">
        <legend className="rotulo mb-3">Forma de pagamento</legend>
        <div className="flex flex-col gap-2">
          <label className={`flex items-start gap-3 p-4 border cursor-pointer ${pagamento === 'pix' ? 'border-grafite border-[1.5px]' : 'border-areia'}`}>
            <input type="radio" name="pagamento" checked={pagamento === 'pix'} onChange={() => setPagamento('pix')} className="accent-grafite size-4 mt-1" />
            <span className="flex-1"><span className="font-medium">Pix</span><span className="block text-cacau text-xs">10% de desconto no valor da bolsa. Aprovação na hora.</span></span>
            <span className="font-medium">{reais(pix.total)}</span>
          </label>
          <label className={`flex items-start gap-3 p-4 border cursor-pointer ${pagamento === 'cartao_ou_boleto' ? 'border-grafite border-[1.5px]' : 'border-areia'}`}>
            <input type="radio" name="pagamento" checked={pagamento === 'cartao_ou_boleto'} onChange={() => setPagamento('cartao_ou_boleto')} className="accent-grafite size-4 mt-1" />
            <span className="flex-1"><span className="font-medium">Cartão de crédito ou boleto</span><span className="block text-cacau text-xs">Cartão em até {PARCELAS_SEM_JUROS}x de {reais(cartao.parcela)} sem juros. Boleto compensa em até 3 dias úteis.</span></span>
            <span className="font-medium">{reais(cartao.total)}</span>
          </label>
        </div>
      </fieldset>

      <section className="mt-8 bg-linho p-5" aria-label="Resumo do pedido">
        <h2 className="rotulo">Resumo</h2>
        <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-2">
          <dt>Subtotal ({quantidade} {quantidade === 1 ? 'bolsa' : 'bolsas'})</dt><dd>{reais(t.subtotal)}</dd>
          <dt>Frete ({frete.nome})</dt><dd>{t.frete ? reais(t.frete) : 'Grátis'}</dd>
          {sacolaPresente && <><dt>Sacola de presente</dt><dd>{reais(t.sacola)}</dd></>}
          {t.descontoPix > 0 && <><dt>Desconto no Pix (10% na bolsa)</dt><dd>−{reais(t.descontoPix)}</dd></>}
          <dt className="font-medium pt-2 border-t border-fio">Total</dt><dd className="font-medium pt-2 border-t border-fio">{reais(t.total)}</dd>
        </dl>
      </section>

      {erro && <p role="alert" className="text-erro mt-6">{erro}</p>}
      <button className="btn btn-principal w-full mt-6" onClick={pagar} disabled={enviando}>{enviando ? 'Abrindo o Mercado Pago…' : 'Pagar no Mercado Pago'}</button>
      <p className="text-xs text-cacau text-center mt-3">Você vai para o ambiente seguro do Mercado Pago e volta para cá ao terminar.</p>
      <p className="text-xs text-cacau text-center mt-2">Ao pagar, você concorda com os <Link to="/termos" className="link">termos de compra</Link>.</p>
    </div>
  )
}
