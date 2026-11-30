import { useEffect } from 'react'
import { Link } from 'react-router'
import { CATALOGO } from '../data/catalogo'
import { PRECO_BOLSA, DESCONTO_PIX, FRETE_GRATIS_ACIMA, PARCELAS_SEM_JUROS, DIAS_PRODUCAO, reais, slugCor } from '../../shared/loja'
import Foto from '../components/Foto'
import CalculoFrete from '../components/CalculoFrete'
import CabecalhoPagina from '../components/CabecalhoPagina'
import { SacolaTraco } from '../components/Ilustracoes'
import { useSacola } from '../state/sacola'

const Linha = ({ k, v, destaque }: { k: React.ReactNode; v: React.ReactNode; destaque?: string }) => (
  <div className="flex justify-between gap-4 text-[13px]"><dt className="text-cacau">{k}</dt><dd className={destaque ?? ''}>{v}</dd></div>
)

export default function Sacola() {
  const { itens, remover, alterarQuantidade, quantidade, cep, frete, escolherFrete } = useSacola()
  useEffect(() => { document.title = `Sacola (${quantidade}) — MELÔH` }, [quantidade])

  if (!itens.length)
    return (
      <>
        <CabecalhoPagina titulo="Sacola (0)" />
        <div className="px-6 pt-16 pb-14 md:py-28 flex justify-center">
          <div className="w-full max-w-[520px] flex flex-col gap-[18px] md:items-center md:text-center">
            <SacolaTraco />
            <h1 className="text-[28px] leading-[36px] md:text-[40px] md:leading-[48px] font-extralight">Sua sacola está vazia</h1>
            <p className="text-[15px] leading-[24px] text-cacau">Cada MELÔH é feita à mão, sob encomenda. Escolha a sua cor e a ferragem.</p>
            <div className="pt-2 w-full md:w-[320px] flex flex-col gap-3">
              <Link to="/#cores" className="btn btn-principal">Ver as bolsas</Link>
              <Link to="/quiz" className="btn btn-contorno">Descubra a sua</Link>
            </div>
            <div className="pt-4 flex flex-col gap-1.5 text-[13px]">
              <p className="text-cacau">Frete grátis em compras acima de {reais(FRETE_GRATIS_ACIMA).replace(',00', '')}.</p>
              <p className="font-medium text-taupe">Já fez um pedido? <Link to="/acompanhar" className="underline underline-offset-4">Acompanhar pedido</Link></p>
            </div>
          </div>
        </div>
      </>
    )

  const subtotal = quantidade * PRECO_BOLSA
  const desconto = Math.round(subtotal * DESCONTO_PIX)
  const falta = Math.max(0, FRETE_GRATIS_ACIMA - subtotal)
  const valorFrete = frete?.preco ?? 0
  const totalPix = subtotal - desconto + valorFrete
  const totalCartao = subtotal + valorFrete

  return (
    <div className="pb-[138px] md:pb-0">
      <CabecalhoPagina titulo={`Sacola (${quantidade})`} />
      <h1 className="sr-only md:not-sr-only md:block mx-auto max-w-[1440px] md:px-16 md:pt-14 md:pb-4 md:text-[40px] md:leading-[48px] font-extralight tracking-[-.01em]">Sacola ({quantidade})</h1>

      <div className="mx-auto max-w-[1440px] md:px-16 md:pt-8 md:pb-24 md:flex md:gap-16 md:items-start">
        <div className="md:flex-1">
          {/* Progresso do frete grátis */}
          <section className="bg-linho px-5 md:px-6 py-5 flex flex-col gap-2.5" aria-label="Frete grátis">
            <p className="text-[13px] font-medium">{falta > 0 ? `Faltam ${reais(falta)} para o frete grátis` : 'Você ganhou frete grátis'}</p>
            <div className="h-1 bg-argila" role="progressbar" aria-valuemin={0} aria-valuemax={FRETE_GRATIS_ACIMA / 100} aria-valuenow={Math.min(subtotal, FRETE_GRATIS_ACIMA) / 100} aria-label="Progresso até o frete grátis">
              <div className="h-full bg-taupe" style={{ width: `${Math.min(100, (subtotal / FRETE_GRATIS_ACIMA) * 100)}%` }} />
            </div>
            <p className="text-[12px] leading-4 text-cacau">Frete grátis em compras acima de {reais(FRETE_GRATIS_ACIMA)}. Isso equivale a 2 bolsas.</p>
          </section>

          {/* Itens */}
          <ul aria-label="Itens da sacola">
            {itens.map((it, i) => (
              <li key={`${it.cor}-${it.ferragem}`} className="flex gap-4 px-5 md:px-0 py-6 border-b border-fio">
                <Link to={`/bolsa/${slugCor(it.cor)}`} className="shrink-0"><Foto src={CATALOGO[it.cor].fotos[0]} alt={CATALOGO[it.cor].alt} className="w-24 h-[120px] rounded-[2px]" /></Link>
                <div className="flex-1 flex flex-col gap-2">
                  <p className="text-[15px] font-medium">Bolsa MELÔH</p>
                  <p className="flex items-center gap-2 text-[12px] text-cacau">
                    <span className="size-2.5 rounded-full" style={{ background: CATALOGO[it.cor].amostra }} aria-hidden="true" />{it.cor} · Ferragem {it.ferragem.toLowerCase()}
                  </p>
                  <p className="text-[12px] leading-[18px] text-cacau">Feita sob encomenda. Pronta em {DIAS_PRODUCAO} dias úteis.</p>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center border border-areia rounded-[2px]" role="group" aria-label={`Quantidade de ${it.cor}`}>
                      <button className="size-11 md:w-[30px] md:h-[34px] grid place-items-center text-[14px]" aria-label="Diminuir" onClick={() => alterarQuantidade(i, it.quantidade - 1)}>−</button>
                      <span className="w-11 md:w-[30px] text-center text-[14px] font-medium" aria-live="polite">{it.quantidade}</span>
                      <button className="size-11 md:w-[30px] md:h-[34px] grid place-items-center text-[14px] disabled:opacity-40" aria-label="Aumentar" disabled={it.quantidade >= 10} onClick={() => alterarQuantidade(i, it.quantidade + 1)}>+</button>
                    </div>
                    <p className="text-[15px] font-medium">{reais(PRECO_BOLSA * it.quantidade)}</p>
                  </div>
                  <div className="flex gap-5 text-[12px] text-taupe">
                    <Link to={`/bolsa/${slugCor(it.cor)}`} className="min-h-11 md:min-h-0 flex items-center underline underline-offset-2">Editar</Link>
                    <button onClick={() => remover(i)} className="min-h-11 md:min-h-0 underline underline-offset-2">Remover</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Entrega */}
          <section className="px-5 md:px-0 py-6 flex flex-col gap-3.5 border-b border-fio" aria-labelledby="titulo-entrega">
            <h2 id="titulo-entrega" className="text-[12px] font-medium uppercase tracking-[.16em] text-taupe">Entrega</h2>
            <p className="text-[13px] leading-5 text-cacau">Informe o CEP para ver prazo e valor do frete.</p>
            <CalculoFrete quantidade={quantidade} cepInicial={cep} selecionado={frete} onEscolher={escolherFrete} />
            <ol className="grid grid-cols-3 gap-2" aria-label="Prazo">
              {[['Hoje', 'Pedido confirmado', true], [`+${DIAS_PRODUCAO} dias úteis`, 'Bolsa pronta e enviada', true], ['+ Frete', 'Prazo do seu CEP', false]].map(([t, d, ok]) => (
                <li key={String(t)} className={`flex flex-col gap-1.5 pt-2 border-t-2 ${ok ? 'border-grafite' : 'border-areia'}`}>
                  <span className="text-[12px] font-medium tracking-[.08em] text-taupe">{t}</span>
                  <span className="text-[12px] leading-4 text-cacau">{d}</span>
                </li>
              ))}
            </ol>
            <p className="text-[12px] leading-4 text-cacau">Prazo total = {DIAS_PRODUCAO} dias úteis de produção + prazo do frete para o seu CEP.</p>
          </section>

          {falta > 0 && (
            <div className="px-5 md:px-0 py-6 border-b md:border-0 border-fio">
              <div className="bg-argila rounded-[2px] p-4 flex justify-between items-center gap-3">
                <div className="flex flex-col gap-1">
                  <p className="text-[13px] font-medium">{quantidade === 1 ? 'Leve 2 e ganhe frete grátis' : 'Falta pouco para o frete grátis'}</p>
                  <p className="text-[12px] leading-4 text-cacau">Escolha outra cor para completar {reais(FRETE_GRATIS_ACIMA)}.</p>
                </div>
                <Link to="/#cores" className="text-[12px] font-medium text-taupe underline underline-offset-2 min-h-11 flex items-center shrink-0">Ver cores</Link>
              </div>
            </div>
          )}
        </div>

        {/* Resumo */}
        <aside className="md:w-[440px] md:shrink-0 md:bg-linho md:rounded-[2px] md:p-3 md:sticky md:top-6" aria-label="Resumo do pedido">
          <div className="px-5 py-6 flex flex-col gap-3 border-b border-fio">
            <h2 className="text-[12px] font-medium uppercase tracking-[.16em] text-taupe">Resumo</h2>
            <dl className="flex flex-col gap-3">
              <Linha k={`Subtotal (${quantidade} ${quantidade === 1 ? 'item' : 'itens'})`} v={reais(subtotal)} />
              <Linha k={`Frete${frete ? ` (${frete.nome})` : ''}`} v={frete ? (frete.gratis ? 'Grátis' : reais(frete.preco)) : 'Calculado pelo CEP'} destaque={frete ? '' : 'text-cacau'} />
              <Linha k="Desconto no Pix (10%)" v={`− ${reais(desconto)}`} destaque="text-taupe" />
              <div className="flex justify-between items-baseline border-t border-fio pt-3">
                <dt className="text-[15px] font-medium">Total no Pix</dt><dd className="text-[18px] font-medium">{reais(totalPix)}</dd>
              </div>
            </dl>
            <p className="text-[12px] leading-4 text-cacau">{frete ? `Com frete ${frete.nome}.` : 'Sem o frete.'} Ou {PARCELAS_SEM_JUROS}x de {reais(Math.floor(totalCartao / PARCELAS_SEM_JUROS))} sem juros no cartão.</p>
          </div>
          <div className="px-5 py-6 flex flex-col gap-2.5 text-[12px] leading-[18px] text-cacau">
            <p>Troca em até 30 dias corridos após o recebimento.</p>
            <p>Feita à mão por Andrea Oliveira, na Grande São Paulo.</p>
            <p>Dúvidas? Chame no direct do Instagram <a href="https://instagram.com/usemeloh" target="_blank" rel="noreferrer" className="underline underline-offset-2">@usemeloh</a>.</p>
            <Link to="/trocas" className="text-[12px] font-medium text-taupe underline underline-offset-2 w-fit">Ler trocas e devoluções</Link>
          </div>
          <div className="fixed md:static bottom-0 inset-x-0 z-20 bg-cru md:bg-transparent border-t border-fio px-5 pt-4 pb-6 flex flex-col items-center gap-3">
            {frete
              ? <Link to="/checkout/entrega" className="btn btn-principal w-full">Ir para o pagamento</Link>
              : <button disabled className="btn btn-principal w-full" aria-describedby="aviso-frete">Ir para o pagamento</button>}
            <p id="aviso-frete" className="text-[12px] text-cacau text-center">{frete ? 'No próximo passo você informa os dados de entrega.' : 'Calcule o frete para continuar.'}</p>
            <Link to="/bolsa/azul" className="text-[12px] font-medium text-taupe underline underline-offset-2">Continuar vendo as bolsas</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
