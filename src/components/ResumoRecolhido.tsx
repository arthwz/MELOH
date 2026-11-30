import { useState } from 'react'
import { CATALOGO } from '../data/catalogo'
import { PRECO_BOLSA, reais } from '../../shared/loja'
import type { ItemSacola } from '../../shared/loja'
import Foto from './Foto'

/** Cartão "Resumo do pedido" que abre os itens em "Ver detalhes" (Figma › Checkout). */
export default function ResumoRecolhido({ itens }: { itens: ItemSacola[] }) {
  const [aberto, setAberto] = useState(false)
  const qtd = itens.reduce((s, i) => s + i.quantidade, 0)
  const primeiro = itens[0]
  const descricao = itens.length === 1 ? `${qtd} ${qtd === 1 ? 'bolsa' : 'bolsas'} MELÔH · ${primeiro.cor} · ${primeiro.ferragem}` : `${qtd} bolsas MELÔH · ${itens.length} cores`
  return (
    <div className="bg-linho border border-fio rounded-[2px] px-4 py-3 pl-3">
      <div className="flex items-center gap-3">
        <Foto src={CATALOGO[primeiro.cor].fotos[0]} alt="" className="w-11 h-14 rounded-[2px] shrink-0" />
        <div className="flex-1 flex flex-col gap-0.5">
          <p className="text-[13px] font-medium">Resumo do pedido</p>
          <p className="text-[12px] text-cacau">{descricao}</p>
        </div>
        <div className="flex flex-col items-end gap-0.5">
          <p className="text-[14px] font-medium">{reais(qtd * PRECO_BOLSA)}</p>
          <button className="text-[12px] text-taupe underline underline-offset-2 min-h-6" aria-expanded={aberto} onClick={() => setAberto(!aberto)}>{aberto ? 'Ocultar' : 'Ver detalhes'}</button>
        </div>
      </div>
      {aberto && (
        <ul className="mt-3 pt-3 border-t border-fio flex flex-col gap-1 text-[12px] text-cacau">
          {itens.map((i) => <li key={`${i.cor}${i.ferragem}`} className="flex justify-between"><span>{i.quantidade}× {i.cor} · ferragem {i.ferragem.toLowerCase()}</span><span>{reais(i.quantidade * PRECO_BOLSA)}</span></li>)}
        </ul>
      )}
    </div>
  )
}
