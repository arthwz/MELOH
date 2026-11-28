import { Link } from 'react-router'
import { CATALOGO } from '../data/catalogo'
import { PRECO_BOLSA, DESCONTO_PIX, FRETE_GRATIS_ACIMA, reais, slugCor } from '../../shared/loja'
import Foto from '../components/Foto'
import { useSacola } from '../state/sacola'

export default function Sacola() {
  const { itens, remover, alterarQuantidade, quantidade } = useSacola()

  if (!itens.length)
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <h1 className="text-3xl font-light">Sua sacola está vazia</h1>
        <p className="text-cacau mt-3">Cada bolsa é feita à mão depois do pedido, em até 3 dias úteis.</p>
        <div className="flex flex-col gap-3 mt-8">
          <Link to="/bolsa/azul" className="btn btn-principal">Ver as bolsas</Link>
          <Link to="/quiz" className="btn btn-contorno">Descubra a sua</Link>
        </div>
      </div>
    )

  const subtotal = quantidade * PRECO_BOLSA
  const desconto = Math.round(subtotal * DESCONTO_PIX)
  const falta = FRETE_GRATIS_ACIMA - subtotal

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 grid md:grid-cols-[1fr_360px] gap-10">
      <section>
        <h1 className="text-3xl font-light">Sacola ({quantidade})</h1>
        <ul className="mt-6 divide-y divide-fio border-y border-fio">
          {itens.map((it, i) => (
            <li key={`${it.cor}-${it.ferragem}`} className="py-5 flex gap-4">
              <Link to={`/bolsa/${slugCor(it.cor)}`}><Foto src={CATALOGO[it.cor].fotos[0]} alt={CATALOGO[it.cor].alt} className="w-24 aspect-[4/5]" /></Link>
              <div className="flex-1">
                <p className="font-medium">Bolsa MELÔH</p>
                <p className="text-cacau">{it.cor} · Ferragem {it.ferragem.toLowerCase()}</p>
                <div className="flex items-center gap-1 mt-3" role="group" aria-label="Quantidade">
                  <button className="size-11 border border-areia" aria-label="Diminuir" onClick={() => alterarQuantidade(i, it.quantidade - 1)}>−</button>
                  <span className="w-8 text-center" aria-live="polite">{it.quantidade}</span>
                  <button className="size-11 border border-areia" aria-label="Aumentar" onClick={() => alterarQuantidade(i, it.quantidade + 1)}>+</button>
                </div>
              </div>
              <div className="text-right flex flex-col justify-between">
                <p>{reais(PRECO_BOLSA * it.quantidade)}</p>
                <button className="link min-h-11" onClick={() => remover(i)}>Remover</button>
              </div>
            </li>
          ))}
        </ul>
        {falta > 0 && <p className="mt-4 text-cacau">Faltam {reais(falta)} para o frete grátis.</p>}
      </section>

      <aside className="bg-linho p-6 h-fit" aria-label="Resumo do pedido">
        <h2 className="rotulo">Resumo</h2>
        <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-2">
          <dt>Subtotal</dt><dd>{reais(subtotal)}</dd>
          <dt>Frete</dt><dd className="text-cacau">{falta <= 0 ? 'Grátis' : 'Calculado pelo CEP'}</dd>
          <dt>Desconto no Pix (10% na bolsa)</dt><dd>−{reais(desconto)}</dd>
        </dl>
        <Link to="/checkout/entrega" className="btn btn-principal w-full mt-6">Ir para o pagamento</Link>
        <Link to="/bolsa/azul" className="link block text-center mt-4">Continuar vendo as bolsas</Link>
      </aside>
    </div>
  )
}
