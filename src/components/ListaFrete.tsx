import { useId } from 'react'
import type { OpcaoFrete } from '../../shared/frete'
import { reais, DIAS_PRODUCAO } from '../../shared/loja'

/** Cartões de opção de frete (Figma › Checkout 1 › Frete). Sem onEscolher, só exibe. */
export default function ListaFrete({ opcoes, selecionado, onEscolher }: { opcoes: OpcaoFrete[]; selecionado?: OpcaoFrete | null; onEscolher?: (o: OpcaoFrete) => void }) {
  const id = useId()
  if (!opcoes.length) return null
  return (
    <fieldset aria-live="polite">
      <legend className="sr-only">Opções de frete</legend>
      <ul className="flex flex-col gap-3">
        {opcoes.map((o) => {
          const ativo = selecionado?.id === o.id
          const corpo = (
            <>
              <span className="flex-1 flex flex-col gap-[3px]">
                <span className="text-[14px] font-medium">{o.nome}{o.transportadora && o.transportadora !== o.nome ? <span className="font-normal text-cacau"> · {o.transportadora}</span> : null}</span>
                <span className="text-[12px] leading-[18px] text-cacau">Chega em até {o.prazoTotal} dias úteis: {o.prazoFrete} de frete + {DIAS_PRODUCAO} de produção</span>
              </span>
              <span className="text-[14px] font-medium">{o.gratis ? 'Grátis' : reais(o.preco)}</span>
            </>
          )
          return (
            <li key={o.id}>
              {onEscolher ? (
                <label className={`flex items-start gap-3 p-4 rounded-[2px] border cursor-pointer ${ativo ? 'bg-linho border-grafite' : 'bg-cru border-areia'}`}>
                  <input type="radio" name={`${id}-frete`} checked={ativo} onChange={() => onEscolher(o)} className="accent-[var(--c-grafite)] size-[18px] mt-px" />
                  {corpo}
                </label>
              ) : <div className="flex items-start gap-3 p-4 rounded-[2px] border border-areia">{corpo}</div>}
            </li>
          )
        })}
      </ul>
    </fieldset>
  )
}
